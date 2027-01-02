import { parseCheckData } from "./checkData";
import type { CheckData } from "./checkData";
import { isRecord } from "./receiptScan";

export type SharedCheck = {
  title: string;
  venmoHandle: string | null;
  data: CheckData;
};

export type CheckWire = { t: string; v: string | null; d: CheckData };

const MAX_TITLE_LENGTH = 120;
const VENMO_HANDLE = /^[A-Za-z0-9_-]{1,60}$/;

/**
 * Renumbers every id from 1. Wizard ids are timestamps and UUIDs, which do not
 * compress, and a person's id becomes their place in the list, which the link
 * to their page uses.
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

export function toCheckWire(check: SharedCheck): CheckWire {
  return { t: check.title, v: check.venmoHandle, d: shortenIds(check.data) };
}

export function parseCheckWire(wire: unknown): SharedCheck | null {
  if (!isRecord(wire)) return null;
  const { t: title, v: venmoHandle } = wire;
  const data = parseCheckData(wire.d);
  if (data === null) return null;
  if (typeof title !== "string" || title === "" || title.length > MAX_TITLE_LENGTH) return null;
  if (venmoHandle !== null && (typeof venmoHandle !== "string" || !VENMO_HANDLE.test(venmoHandle))) {
    return null;
  }
  return { title, venmoHandle, data };
}
