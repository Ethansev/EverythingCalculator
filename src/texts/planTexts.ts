import { friendKey } from "@/utils/friends/friendNames";
import type { SharedCheck } from "@/utils/meal/checkWire";
import { personShareMessage } from "@/utils/meal/personShare";
import { calculateSplit } from "@/utils/meal/splitCalculations";

export type TextableFriend = { id: string; name: string; phone: string | null; textConsent: boolean };

export type PlannedText = { friendId: string; name: string; to: string; amountCents: number; body: string };

const STOP_HINT = "Reply STOP to stop these texts.";

export function planTexts(input: {
  check: SharedCheck;
  personUrl: (personId: string) => string;
  friends: TextableFriend[];
  /** Cents last texted to each friend for this check, by friend id. */
  sentForCheck: Record<string, number>;
  /** Ids of friends who have had any text before. */
  textedBefore: string[];
}): { texts: PlannedText[]; alreadySent: string[] } {
  const { check, personUrl, friends, sentForCheck, textedBefore } = input;
  const { title, data } = check;
  const { perPerson } = calculateSplit(data.items, data.charges, data.people);
  const payer = data.people.find((person) => person.id === data.paidBy) ?? null;
  const texts: PlannedText[] = [];
  const alreadySent: string[] = [];
  const reached = new Set<string>();
  data.people.forEach((person, index) => {
    if (person.id === payer?.id) return;
    const friend = friends.find((candidate) => friendKey(candidate.name) === friendKey(person.name));
    if (friend === undefined || friend.phone === null || !friend.textConsent || reached.has(friend.id)) return;
    const amount = perPerson.find((breakdown) => breakdown.personId === person.id)?.total ?? 0;
    const amountCents = Math.round(amount * 100);
    if (amountCents <= 0) return;
    reached.add(friend.id);
    if (sentForCheck[friend.id] === amountCents) {
      alreadySent.push(person.name);
      return;
    }
    const message = personShareMessage({
      name: person.name,
      amount,
      title,
      date: data.date ?? null,
      payerName: payer?.name ?? null,
      note: data.note ?? null,
    });
    const stop = textedBefore.includes(friend.id) ? "" : ` ${STOP_HINT}`;
    texts.push({
      friendId: friend.id,
      name: person.name,
      to: friend.phone,
      amountCents,
      body: `${message} ${personUrl(String(index + 1))}${stop}`,
    });
  });
  return { texts, alreadySent };
}
