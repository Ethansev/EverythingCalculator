import { MAX_FRIENDS } from "@/utils/friends/friendNames";
import type { LinkableFriend } from "@/utils/friends/friendLink";
import type { Friend } from "@/utils/friends/friendNames";
import type { Invite } from "@/utils/friends/invite";
import { isPaymentKind } from "@/utils/payments/paymentMethods";
import { db } from "./client";
import { newInviteToken } from "./inviteToken";

export type SavedFriend = LinkableFriend & { id: string };

export async function listFriends(userId: string): Promise<SavedFriend[]> {
  const rows = await db.friend.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      phone: true,
      inviteToken: true,
      textConsentAt: true,
      linkedUser: {
        select: { paymentMethods: { orderBy: { createdAt: "asc" }, select: { kind: true, handle: true } } },
      },
    },
  });
  return rows.map(({ inviteToken, linkedUser, textConsentAt, ...rest }): SavedFriend => {
    const friend = { ...rest, textConsent: textConsentAt !== null };
    if (linkedUser === null) return { ...friend, link: { status: "open", inviteToken } };
    const methods = linkedUser.paymentMethods.flatMap(({ kind, handle }) =>
      isPaymentKind(kind) ? [{ kind, handle }] : []
    );
    return { ...friend, link: { status: "linked", methods } };
  });
}

export type SaveFriendResult = "saved" | "full";

/** A name already on the list keeps its row; a phone number given with it replaces the stored one. */
export async function saveFriend(userId: string, friend: Friend): Promise<SaveFriendResult> {
  const existing = await db.friend.findFirst({
    where: { userId, name: { equals: friend.name, mode: "insensitive" } },
    select: { id: true, phone: true },
  });
  if (existing !== null) {
    if (friend.phone !== null && friend.phone !== existing.phone) {
      await db.friend.update({
        where: { id: existing.id },
        data: { phone: friend.phone, textConsentAt: null },
      });
    }
    return "saved";
  }
  const count = await db.friend.count({ where: { userId } });
  if (count >= MAX_FRIENDS) return "full";
  await db.friend.create({ data: { userId, ...friend, inviteToken: newInviteToken() } });
  return "saved";
}

export async function removeFriend(userId: string, id: string): Promise<void> {
  await db.friend.deleteMany({ where: { id, userId } });
}

export async function findInvite(token: string): Promise<Invite | null> {
  const friend = await db.friend.findUnique({
    where: { inviteToken: token },
    select: { name: true, userId: true, linkedUserId: true, user: { select: { name: true } } },
  });
  if (friend === null) return null;
  return {
    ownerId: friend.userId,
    ownerName: friend.user.name,
    friendName: friend.name,
    linkedUserId: friend.linkedUserId,
  };
}

export async function isLinkedWith(ownerId: string, userId: string): Promise<boolean> {
  return (await db.friend.count({ where: { userId: ownerId, linkedUserId: userId } })) > 0;
}

export async function linkFriend(token: string, userId: string): Promise<void> {
  await db.friend.updateMany({
    where: { inviteToken: token, linkedUserId: null, NOT: { userId } },
    data: { linkedUserId: userId },
  });
}

export type LinkedOwner = { friendId: string; ownerName: string | null };

export async function listLinkedOwners(userId: string): Promise<LinkedOwner[]> {
  const rows = await db.friend.findMany({
    where: { linkedUserId: userId },
    orderBy: { createdAt: "asc" },
    select: { id: true, user: { select: { name: true } } },
  });
  return rows.map(({ id, user }) => ({ friendId: id, ownerName: user.name }));
}

export async function unlinkFriend(userId: string, friendId: string): Promise<void> {
  await db.friend.updateMany({ where: { id: friendId, linkedUserId: userId }, data: { linkedUserId: null } });
}

export async function setTextConsent(userId: string, friendId: string, agreed: boolean): Promise<void> {
  await db.friend.updateMany({
    where: { id: friendId, userId, phone: { not: null } },
    data: { textConsentAt: agreed ? new Date() : null },
  });
}

export async function clearTextConsent(friendId: string): Promise<void> {
  await db.friend.updateMany({ where: { id: friendId }, data: { textConsentAt: null } });
}
