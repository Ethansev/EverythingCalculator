"use server";

import { revalidatePath } from "next/cache";
import { currentUser, signIn, signOut } from "@/auth";
import { addPaymentMethod, removePaymentMethod } from "@/db/paymentMethods";
import { MAX_PAYMENT_METHODS, PAYMENT_KINDS, isPaymentKind, normalizePaymentMethod } from "@/utils/payments/paymentMethods";

export type AddPaymentState = { error: string } | null;

export async function signInWithGoogle(form: FormData) {
  const redirectTo = form.get("from") === "/meal" ? "/account?from=/meal" : "/account";
  await signIn("google", { redirectTo });
}

export async function signOutOfAccount() {
  await signOut({ redirectTo: "/account" });
}

export async function addPaymentMethodAction(
  _previous: AddPaymentState,
  form: FormData
): Promise<AddPaymentState> {
  const user = await currentUser();
  if (user === null) return { error: "Sign in again to save this." };
  const kind = form.get("kind");
  const method = normalizePaymentMethod(kind, form.get("handle"));
  if (method === null) {
    const label = isPaymentKind(kind) ? PAYMENT_KINDS[kind].label : "payment";
    return { error: `That doesn't look like ${label} details.` };
  }
  if ((await addPaymentMethod(user.id, method)) === "full") {
    return { error: `You can save up to ${MAX_PAYMENT_METHODS}. Remove one first.` };
  }
  revalidatePath("/account");
  return null;
}

export async function removePaymentMethodAction(form: FormData) {
  const user = await currentUser();
  const id = form.get("id");
  if (user === null || typeof id !== "string") return;
  await removePaymentMethod(user.id, id);
  revalidatePath("/account");
}
