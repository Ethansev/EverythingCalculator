import { parseCheckWire, toCheckWire } from "./checkWire";
import type { SharedCheck } from "./checkWire";

const MAX_TOKEN_LENGTH = 12_000;
const MAX_JSON_BYTES = 200_000;
const TOKEN = /^[A-Za-z0-9_-]+$/;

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
  const packed = await throughStream(
    new TextEncoder().encode(JSON.stringify(toCheckWire(check))),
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
    return parseCheckWire(JSON.parse(new TextDecoder().decode(unpacked)));
  } catch {
    return null;
  }
}
