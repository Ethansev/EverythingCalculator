import type { Charge, Person, ReceiptItem } from "@/types/meal";
import { isIsoDate } from "./checkDate";
import { MAX_QUANTITY } from "./itemUnits";
import { isRecord } from "./receiptScan";

export type CheckData = {
  people: Person[];
  items: ReceiptItem[];
  charges: Charge[];
  /** The day of the meal, YYYY-MM-DD. */
  date?: string;
  /** Person id of whoever paid the bill; the others owe them. */
  paidBy?: string;
  /** A few words from whoever sends the check, shown to everyone on it. */
  note?: string;
};

export const MAX_NOTE_LENGTH = 200;

export function cleanNote(typed: string): string | undefined {
  const note = typed.trim().slice(0, MAX_NOTE_LENGTH);
  return note === "" ? undefined : note;
}

const isFiniteNumber = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

const isCount = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= MAX_QUANTITY;

const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");

function parsePerson(value: unknown): Person | null {
  if (!isRecord(value)) return null;
  const { id, name, color } = value;
  if (typeof id !== "string" || typeof name !== "string" || typeof color !== "string") {
    return null;
  }
  return { id, name, color };
}

function parseItem(value: unknown): ReceiptItem | null {
  if (!isRecord(value)) return null;
  const { id, name, price, assignedTo, exactSplits, quantity, units } = value;
  if (typeof id !== "string" || typeof name !== "string") return null;
  if (!isFiniteNumber(price) || !isStringArray(assignedTo)) return null;
  const item: ReceiptItem = { id, name, price, assignedTo };
  if (exactSplits !== undefined) {
    if (!isRecord(exactSplits)) return null;
    const splits: Record<string, number> = {};
    for (const [key, v] of Object.entries(exactSplits)) {
      if (!isFiniteNumber(v)) return null;
      splits[key] = v;
    }
    item.exactSplits = splits;
  }
  if (quantity !== undefined) {
    if (!isCount(quantity)) return null;
    item.quantity = quantity;
  }
  if (units !== undefined) {
    if (!isRecord(units)) return null;
    const held: Record<string, number> = {};
    for (const [key, v] of Object.entries(units)) {
      if (!isCount(v)) return null;
      held[key] = v;
    }
    item.units = held;
  }
  return item;
}

function parseCharge(value: unknown): Charge | null {
  if (!isRecord(value)) return null;
  const { id, kind, label, mode, value: amount, appliesTo } = value;
  if (typeof id !== "string" || typeof label !== "string") return null;
  if (kind !== "tax" && kind !== "tip" && kind !== "gratuity" && kind !== "discount") {
    return null;
  }
  if (mode !== "percent" && mode !== "amount") return null;
  if (!isFiniteNumber(amount)) return null;
  const charge: Charge = { id, kind, label, mode, value: amount };
  if (appliesTo !== undefined) {
    if (!isStringArray(appliesTo)) return null;
    charge.appliesTo = appliesTo;
  }
  return charge;
}

function parseAll<T>(values: unknown, parse: (value: unknown) => T | null): T[] | null {
  if (!Array.isArray(values)) return null;
  const parsed: T[] = [];
  for (const value of values) {
    const one = parse(value);
    if (one === null) return null;
    parsed.push(one);
  }
  return parsed;
}

export function parseCheckData(value: unknown): CheckData | null {
  if (!isRecord(value)) return null;
  const people = parseAll(value.people, parsePerson);
  const items = parseAll(value.items, parseItem);
  const charges = parseAll(value.charges, parseCharge);
  if (people === null || items === null || charges === null) return null;
  const result: CheckData = { people, items, charges };
  const { date, paidBy, note } = value;
  if (note !== undefined) {
    if (typeof note !== "string" || cleanNote(note) !== note) return null;
    result.note = note;
  }
  if (date !== undefined) {
    if (!isIsoDate(date)) return null;
    result.date = date;
  }
  if (paidBy !== undefined) {
    if (typeof paidBy !== "string") return null;
    result.paidBy = paidBy;
  }
  return result;
}
