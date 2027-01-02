"use server";

import { revalidatePath } from "next/cache";
import { linkFriend } from "@/db/friends";
import { loadInviteView } from "./loadInviteView";

export async function linkAccountAction(form: FormData) {
  const token = form.get("token");
  if (typeof token !== "string") return;
  const { view, viewerId } = await loadInviteView(token);
  if (view.kind !== "offer" || viewerId === null) return;
  await linkFriend(token, viewerId);
  revalidatePath(`/invite/${token}`);
  revalidatePath("/account");
}
