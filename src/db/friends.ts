import { MAX_FRIENDS } from "@/utils/friends/friendNames";
import { db } from "./client";

export type SavedFriend = { id: string; name: string };

export function listFriends(userId: string): Promise<SavedFriend[]> {
  return db.friend.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export type AddFriendResult = "added" | "full";

export async function addFriend(userId: string, name: string): Promise<AddFriendResult> {
  const count = await db.friend.count({ where: { userId } });
  if (count >= MAX_FRIENDS) return "full";
  const existing = await db.friend.findFirst({
    where: { userId, name: { equals: name, mode: "insensitive" } },
    select: { id: true },
  });
  if (existing === null) await db.friend.create({ data: { userId, name } });
  return "added";
}

export async function removeFriend(userId: string, id: string): Promise<void> {
  await db.friend.deleteMany({ where: { id, userId } });
}
