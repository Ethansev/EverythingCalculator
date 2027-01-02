import type { PaymentMethod } from "@/utils/payments/paymentMethods";
import { friendKey } from "./friendNames";
import type { Friend } from "./friendNames";

export type FriendLink =
  | { status: "open"; inviteToken: string }
  | { status: "linked"; methods: PaymentMethod[] };

export type LinkableFriend = Friend & { link: FriendLink; textConsent: boolean };

export function linkedFriendMethods(payerName: string, friends: LinkableFriend[]): PaymentMethod[] {
  const link = friends.find((friend) => friendKey(friend.name) === friendKey(payerName))?.link;
  return link?.status === "linked" ? link.methods : [];
}

/** People on the check, other than the payer, whose friend entry has a number and agreed to texts. */
export function textableNames(
  people: { id: string; name: string }[],
  paidBy: string | null,
  friends: LinkableFriend[]
): string[] {
  const reached = new Set<LinkableFriend>();
  return people.flatMap((person) => {
    if (person.id === paidBy) return [];
    const friend = friends.find((candidate) => friendKey(candidate.name) === friendKey(person.name));
    if (friend === undefined || friend.phone === null || !friend.textConsent || reached.has(friend)) return [];
    reached.add(friend);
    return [person.name];
  });
}
