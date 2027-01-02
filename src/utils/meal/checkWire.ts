import { parseCheckData } from "./checkData";
import type { CheckData } from "./checkData";
import { parsePaymentMethods } from "@/utils/payments/paymentMethods";
import type { PaymentMethod } from "@/utils/payments/paymentMethods";
import { isRecord } from "./receiptScan";

export type SharedCheck = {
  title: string;
  /** How the payer can be paid; empty when there is no payer or nothing was given. */
  paymentMethods: PaymentMethod[];
  data: CheckData;
};

export type CheckWire = { t: string; m: PaymentMethod[]; d: CheckData };

const MAX_TITLE_LENGTH = 120;

/** Checks made before payment methods carry `v`: one Venmo handle, or null. */
function wirePaymentMethods(wire: Record<string, unknown>): PaymentMethod[] | null {
  if (wire.m !== undefined) return parsePaymentMethods(wire.m);
  if (wire.v === null) return [];
  return parsePaymentMethods([{ kind: "venmo", handle: wire.v }]);
}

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
  if (data.note !== undefined) result.note = data.note;
  const payer = data.paidBy === undefined ? undefined : personIds.get(data.paidBy);
  if (payer !== undefined) result.paidBy = payer;
  return result;
}

export function toCheckWire(check: SharedCheck): CheckWire {
  return { t: check.title, m: check.paymentMethods, d: shortenIds(check.data) };
}

export function parseCheckWire(wire: unknown): SharedCheck | null {
  if (!isRecord(wire)) return null;
  const { t: title } = wire;
  const data = parseCheckData(wire.d);
  const paymentMethods = wirePaymentMethods(wire);
  if (data === null || paymentMethods === null) return null;
  if (typeof title !== "string" || title === "" || title.length > MAX_TITLE_LENGTH) return null;
  return { title, paymentMethods, data };
}
