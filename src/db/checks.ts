import { randomBytes } from "node:crypto";
import { parseCheckData } from "@/utils/meal/checkData";
import type { SharedCheck } from "@/utils/meal/checkWire";
import { parsePaymentMethods } from "@/utils/payments/paymentMethods";
import { newCheckId } from "./checkId";
import { db } from "./client";

export async function createCheck(check: SharedCheck): Promise<{ id: string; editToken: string }> {
  const row = await db.check.create({
    data: {
      id: newCheckId(),
      editToken: randomBytes(24).toString("base64url"),
      title: check.title,
      paymentMethods: check.paymentMethods,
      data: check.data,
    },
    select: { id: true, editToken: true },
  });
  return row;
}

export async function updateCheck(id: string, editToken: string, check: SharedCheck): Promise<boolean> {
  const { count } = await db.check.updateMany({
    where: { id, editToken },
    data: { title: check.title, paymentMethods: check.paymentMethods, data: check.data },
  });
  return count === 1;
}

export async function findCheck(id: string): Promise<SharedCheck | null> {
  const row = await db.check.findUnique({
    where: { id },
    select: { title: true, paymentMethods: true, data: true },
  });
  if (row === null) return null;
  const data = parseCheckData(row.data);
  const paymentMethods = parsePaymentMethods(row.paymentMethods);
  if (data === null || paymentMethods === null) return null;
  return { title: row.title, paymentMethods, data };
}
