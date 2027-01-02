"use server";

import { revalidatePath } from "next/cache";
import { currentUser, signIn, signOut } from "@/auth";
import { removeFriend, saveFriend, setTextConsent, unlinkFriend } from "@/db/friends";
import { addPaymentMethod, removePaymentMethod } from "@/db/paymentMethods";
import { textingStatus } from "@/texts/twilioConfig";
import { MAX_FRIENDS, cleanFriendName } from "@/utils/friends/friendNames";
import { parsePhone } from "@/utils/friends/phone";
import { MAX_PAYMENT_METHODS, PAYMENT_KINDS, isPaymentKind, normalizePaymentMethod } from "@/utils/payments/paymentMethods";
import { signInRedirect } from "./signInRedirect";

export type AddPaymentState = { error: string } | null;

export async function signInWithGoogle(form: FormData) {
  await signIn("google", { redirectTo: signInRedirect(form.get("from")) });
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

export type AddFriendState = { error: string } | null;

export async function addFriendAction(_previous: AddFriendState, form: FormData): Promise<AddFriendState> {
  const user = await currentUser();
  if (user === null) return { error: "Sign in again to save this." };
  const name = cleanFriendName(form.get("name"));
  if (name === null) return { error: "Enter a name of up to 40 characters." };
  const parsed = parsePhone(form.get("phone"));
  if (!parsed.ok) return { error: "That doesn't look like a phone number." };
  if ((await saveFriend(user.id, { name, phone: parsed.phone })) === "full") {
    return { error: `You can save up to ${MAX_FRIENDS} friends. Remove one first.` };
  }
  revalidatePath("/account");
  return null;
}

export async function removeFriendAction(form: FormData) {
  const user = await currentUser();
  const id = form.get("id");
  if (user === null || typeof id !== "string") return;
  await removeFriend(user.id, id);
  revalidatePath("/account");
}

export async function unlinkAction(form: FormData) {
  const user = await currentUser();
  const friendId = form.get("friendId");
  if (user === null || typeof friendId !== "string") return;
  await unlinkFriend(user.id, friendId);
  revalidatePath("/account");
}

export async function setTextConsentAction(form: FormData) {
  const user = await currentUser();
  const friendId = form.get("friendId");
  if (user === null || typeof friendId !== "string" || textingStatus(user.email) === "off") return;
  await setTextConsent(user.id, friendId, form.get("agreed") === "yes");
  revalidatePath("/account");
}
