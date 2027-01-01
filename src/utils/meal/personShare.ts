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
};

type PersonViewBase = { person: Person; breakdown: PersonBreakdown; lines: PersonItemLine[] };

export type PersonView =
  | (PersonViewBase & { role: "owes"; payer: Person | null })
  | (PersonViewBase & { role: "payer"; owedByOthers: number });

export function formatNameList(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

function itemLines(data: CheckData, breakdown: PersonBreakdown): PersonItemLine[] {
  const nameById = new Map(data.people.map((p) => [p.id, p.name]));
  return breakdown.itemShares.map((share) => {
    const item = data.items.find((i) => i.id === share.itemId);
    const sharedWith = (item?.assignedTo ?? [])
      .filter((id) => id !== breakdown.personId)
      .flatMap((id) => nameById.get(id) ?? []);
    return { itemId: share.itemId, name: share.itemName, amount: share.amount, sharedWith };
  });
}

export function buildPersonView(data: CheckData, personId: string): PersonView | null {
  const person = data.people.find((p) => p.id === personId);
  if (!person) return null;
  const { perPerson } = calculateSplit(data.items, data.charges, data.people);
  const breakdown = perPerson.find((b) => b.personId === personId);
  if (!breakdown) return null;
  const lines = itemLines(data, breakdown);
  if (data.paidBy === personId) {
    const owedCents = perPerson
      .filter((b) => b.personId !== personId)
      .reduce((sum, b) => sum + Math.round(b.total * 100), 0);
    return { role: "payer", person, breakdown, lines, owedByOthers: owedCents / 100 };
  }
  const payer = data.people.find((p) => p.id === data.paidBy) ?? null;
  return { role: "owes", person, breakdown, lines, payer };
}

export function personShareMessage(input: {
  name: string;
  amount: number;
  title: string;
  date: string | null;
  payerName: string | null;
}): string {
  const { name, amount, title, date, payerName } = input;
  const owes = payerName === null ? "you owe" : `you owe ${payerName}`;
  const when = date === null ? "" : ` (${formatCheckDate(date)})`;
  return `${name}, ${owes} ${formatCurrency(amount)} for ${title}${when}.`;
}
