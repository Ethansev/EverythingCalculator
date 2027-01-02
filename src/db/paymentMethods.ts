import { MAX_PAYMENT_METHODS, isPaymentKind } from "@/utils/payments/paymentMethods";
import type { PaymentMethod } from "@/utils/payments/paymentMethods";
import { db } from "./client";

export type SavedPaymentMethod = PaymentMethod & { id: string };

export async function listPaymentMethods(userId: string): Promise<SavedPaymentMethod[]> {
  const rows = await db.paymentMethod.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { id: true, kind: true, handle: true },
  });
  return rows.flatMap(({ id, kind, handle }) => (isPaymentKind(kind) ? [{ id, kind, handle }] : []));
}

export type AddResult = "added" | "full";

export async function addPaymentMethod(userId: string, method: PaymentMethod): Promise<AddResult> {
  const count = await db.paymentMethod.count({ where: { userId } });
  if (count >= MAX_PAYMENT_METHODS) return "full";
  await db.paymentMethod.upsert({
    where: { userId_kind_handle: { userId, ...method } },
    create: { userId, ...method },
    update: {},
  });
  return "added";
}

export async function removePaymentMethod(userId: string, id: string): Promise<void> {
  await db.paymentMethod.deleteMany({ where: { id, userId } });
}
