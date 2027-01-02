import { db } from "./client";

export async function sentForCheck(checkId: string, friendIds: string[]): Promise<Record<string, number>> {
  const rows = await db.checkText.findMany({
    where: { checkId, friendId: { in: friendIds } },
    select: { friendId: true, amountCents: true },
  });
  return Object.fromEntries(rows.map(({ friendId, amountCents }) => [friendId, amountCents]));
}

export async function textedBefore(friendIds: string[]): Promise<string[]> {
  const rows = await db.checkText.findMany({
    where: { friendId: { in: friendIds } },
    distinct: ["friendId"],
    select: { friendId: true },
  });
  return rows.map(({ friendId }) => friendId);
}

export async function recordText(checkId: string, friendId: string, amountCents: number): Promise<void> {
  await db.checkText.upsert({
    where: { checkId_friendId: { checkId, friendId } },
    create: { checkId, friendId, amountCents },
    update: { amountCents, sentAt: new Date() },
  });
}
