import type { Person } from "@/types/meal";
import { calculateSplit } from "./splitCalculations";
import type { PersonBreakdown } from "./splitCalculations";
import type { CheckData } from "./checkData";
import { formatCheckDate } from "./checkDate";
import { formatCurrency } from "./formatCurrency";

export type PersonItemLine = {
  itemId: string;
  name: string;
  amount: number;
  sharedWith: string[];
  /** Set when the line was split by uneven units: theirs, out of those handed out. */
  units: { taken: number; of: number } | null;
  price: number;
  split: PersonLineShare[];
};

export type PersonLineShare = {
  name: string;
  amount: number;
  units: number | null;
  isSelf: boolean;
};

type PersonViewBase = { person: Person; breakdown: PersonBreakdown; lines: PersonItemLine[] };

export type PersonView =
  | (PersonViewBase & { role: "owes"; payer: Person | null })
  | (PersonViewBase & { role: "payer"; owedByOthers: number });

export function formatNameList(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

export function lineNote(line: Pick<PersonItemLine, "sharedWith" | "units">): string | null {
  const parts = [
    ...(line.units === null ? [] : [`${line.units.taken} of ${line.units.of}`]),
    ...(line.sharedWith.length === 0 ? [] : [`with ${formatNameList(line.sharedWith)}`]),
  ];
  return parts.length === 0 ? null : parts.join(", ");
}

function itemLines(
  data: CheckData,
  breakdown: PersonBreakdown,
  perPerson: PersonBreakdown[]
): PersonItemLine[] {
  const nameById = new Map(data.people.map((p) => [p.id, p.name]));
  return breakdown.itemShares.map((share) => {
    const item = data.items.find((i) => i.id === share.itemId);
    const sharedWith = (item?.assignedTo ?? [])
      .filter((id) => id !== breakdown.personId)
      .flatMap((id) => nameById.get(id) ?? []);
    const uneven = !share.isCustom && share.unitTotal !== share.shareCount;
    const units = uneven ? { taken: share.units, of: share.unitTotal } : null;
    const split = perPerson.flatMap((other) => {
      const theirs = other.itemShares.find((s) => s.itemId === share.itemId);
      if (!theirs) return [];
      return {
        name: nameById.get(other.personId) ?? "",
        amount: theirs.amount,
        units: uneven ? theirs.units : null,
        isSelf: other.personId === breakdown.personId,
      };
    });
    return {
      itemId: share.itemId,
      name: share.itemName,
      amount: share.amount,
      sharedWith,
      units,
      price: item?.price ?? share.amount,
      split,
    };
  });
}

export function buildPersonView(data: CheckData, personId: string): PersonView | null {
  const person = data.people.find((p) => p.id === personId);
  if (!person) return null;
  const { perPerson } = calculateSplit(data.items, data.charges, data.people);
  const breakdown = perPerson.find((b) => b.personId === personId);
  if (!breakdown) return null;
  const lines = itemLines(data, breakdown, perPerson);
  if (data.paidBy === personId) {
    const owedCents = perPerson
      .filter((b) => b.personId !== personId)
      .reduce((sum, b) => sum + Math.round(b.total * 100), 0);
    return { role: "payer", person, breakdown, lines, owedByOthers: owedCents / 100 };
  }
  const payer = data.people.find((p) => p.id === data.paidBy) ?? null;
  return { role: "owes", person, breakdown, lines, payer };
}

const withNote = (message: string, note: string | null) => (note === null ? message : `${message} ${note}`);

export function groupShareMessage(input: {
  title: string;
  date: string | null;
  payerName: string | null;
  note: string | null;
}): string {
  const { title, date, payerName, note } = input;
  const when = date === null ? "" : ` (${formatCheckDate(date)})`;
  const owe = payerName === null ? "you owe" : `you owe ${payerName}`;
  return withNote(`${title}${when}: tap your name to see what ${owe}.`, note);
}

export function personShareMessage(input: {
  name: string;
  amount: number;
  title: string;
  date: string | null;
  payerName: string | null;
  note: string | null;
}): string {
  const { name, amount, title, date, payerName, note } = input;
  const owes = payerName === null ? "you owe" : `you owe ${payerName}`;
  const when = date === null ? "" : ` (${formatCheckDate(date)})`;
  return withNote(`${name}, ${owes} ${formatCurrency(amount)} for ${title}${when}.`, note);
}
