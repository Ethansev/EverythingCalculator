import { parseCheckData } from "./checkData";
import type { CheckData } from "./checkData";
import { isRecord } from "./receiptScan";

export type SharedCheck = {
  title: string;
  venmoHandle: string | null;
  data: CheckData;
};

const MAX_TOKEN_LENGTH = 12_000;
const MAX_JSON_BYTES = 200_000;
const MAX_TITLE_LENGTH = 120;
const TOKEN = /^[A-Za-z0-9_-]+$/;
const VENMO_HANDLE = /^[A-Za-z0-9_-]{1,60}$/;

/**
 * Renumbers every id from 1. Wizard ids are timestamps and UUIDs, which do not
 * compress, and the link only needs them to agree with each other.
 */
export function shortenIds(data: CheckData): CheckData {
  const personIds = new Map(data.people.map((p, index) => [p.id, String(index + 1)]));
  const short = (ids: string[]) => ids.flatMap((id) => personIds.get(id) ?? []);
  const shortKeys = (byPerson: Record<string, number>) => {
    const renumbered: Record<string, number> = {};
    for (const [id, value] of Object.entries(byPerson)) {
      const shortId = personIds.get(id);
      if (shortId !== undefined) renumbered[shortId] = value;
    }
    return renumbered;
  };
  const result: CheckData = {
    people: data.people.map((p) => ({ ...p, id: personIds.get(p.id) ?? p.id })),
    items: data.items.map((item, index) => {
      const { exactSplits, units, ...rest } = item;
      return {
        ...rest,
        id: String(index + 1),
        assignedTo: short(item.assignedTo),
        ...(exactSplits === undefined ? {} : { exactSplits: shortKeys(exactSplits) }),
        ...(units === undefined ? {} : { units: shortKeys(units) }),
      };
    }),
    charges: data.charges.map((charge, index) => {
      const { appliesTo, ...rest } = charge;
      const renumbered = { ...rest, id: String(index + 1) };
      return appliesTo === undefined ? renumbered : { ...renumbered, appliesTo: short(appliesTo) };
    }),
  };
  if (data.date !== undefined) result.date = data.date;
  const payer = data.paidBy === undefined ? undefined : personIds.get(data.paidBy);
  if (payer !== undefined) result.paidBy = payer;
  return result;
}

async function throughStream(
  bytes: Uint8Array<ArrayBuffer>,
  stream: CompressionStream | DecompressionStream,
  maxBytes: number
): Promise<Uint8Array<ArrayBuffer> | null> {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(token: string): Uint8Array<ArrayBuffer> {
  const binary = atob(token.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function encodeCheckLink(check: SharedCheck): Promise<string> {
  const json = JSON.stringify({
    t: check.title,
    v: check.venmoHandle,
    d: shortenIds(check.data),
  });
  const packed = await throughStream(
    new TextEncoder().encode(json),
    new CompressionStream("deflate-raw"),
    MAX_JSON_BYTES
  );
  if (packed === null) throw new Error("This check is too large to share as a link.");
  return toBase64Url(packed);
}

export async function decodeCheckLink(token: string): Promise<SharedCheck | null> {
  if (token.length === 0 || token.length > MAX_TOKEN_LENGTH || !TOKEN.test(token)) return null;
  try {
    const unpacked = await throughStream(
      fromBase64Url(token),
      new DecompressionStream("deflate-raw"),
      MAX_JSON_BYTES
    );
    if (unpacked === null) return null;
    const wire: unknown = JSON.parse(new TextDecoder().decode(unpacked));
    if (!isRecord(wire)) return null;
    const { t: title, v: venmoHandle } = wire;
    const data = parseCheckData(wire.d);
    if (data === null) return null;
    if (typeof title !== "string" || title === "" || title.length > MAX_TITLE_LENGTH) return null;
    if (venmoHandle !== null && (typeof venmoHandle !== "string" || !VENMO_HANDLE.test(venmoHandle))) {
      return null;
    }
    return { title, venmoHandle, data };
  } catch {
    return null;
  }
}
