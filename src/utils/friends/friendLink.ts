import type { PaymentMethod } from "@/utils/payments/paymentMethods";
import { friendKey } from "./friendNames";
import type { Friend } from "./friendNames";

export type FriendLink =
  | { status: "open"; inviteToken: string }
  | { status: "linked"; methods: PaymentMethod[] };

export type LinkableFriend = Friend & { link: FriendLink };

export function linkedFriendMethods(payerName: string, friends: LinkableFriend[]): PaymentMethod[] {
  const link = friends.find((friend) => friendKey(friend.name) === friendKey(payerName))?.link;
  return link?.status === "linked" ? link.methods : [];
}

export function invitesByPerson(
  people: { id: string; name: string }[],
  friends: LinkableFriend[]
): Record<string, string> {
  const invites: Record<string, string> = {};
  for (const person of people) {
    const link = friends.find((friend) => friendKey(friend.name) === friendKey(person.name))?.link;
    if (link?.status === "open") invites[person.id] = link.inviteToken;
  }
  return invites;
}
