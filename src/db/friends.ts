import { MAX_FRIENDS } from "@/utils/friends/friendNames";
import type { Friend } from "@/utils/friends/friendNames";
import { db } from "./client";

export type SavedFriend = Friend & { id: string };

export function listFriends(userId: string): Promise<SavedFriend[]> {
  return db.friend.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    select: { id: true, name: true, phone: true },
  });
}

export type SaveFriendResult = "saved" | "full";

/** A name already on the list keeps its row; a phone number given with it replaces the stored one. */
export async function saveFriend(userId: string, friend: Friend): Promise<SaveFriendResult> {
  const existing = await db.friend.findFirst({
    where: { userId, name: { equals: friend.name, mode: "insensitive" } },
    select: { id: true },
  });
  if (existing !== null) {
    if (friend.phone !== null) {
      await db.friend.update({ where: { id: existing.id }, data: { phone: friend.phone } });
    }
    return "saved";
  }
  const count = await db.friend.count({ where: { userId } });
  if (count >= MAX_FRIENDS) return "full";
  await db.friend.create({ data: { userId, ...friend } });
  return "saved";
}

export async function removeFriend(userId: string, id: string): Promise<void> {
  await db.friend.deleteMany({ where: { id, userId } });
}
