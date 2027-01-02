import { currentUser } from "@/auth";
import { recordText, sentForCheck, textedBefore } from "@/db/checkTexts";
import { clearTextConsent, listFriends } from "@/db/friends";
import { planTexts } from "@/texts/planTexts";
import { sendTexts } from "@/texts/sendTexts";
import type { TextResult } from "@/texts/sendTexts";
import { textingStatus } from "@/texts/twilioConfig";
import { twilioSender } from "@/texts/twilioSender";
import { loadCheck } from "../../../../c/loadCheck";
import { savedCheckLinks } from "../../../../meal/checkLinks";
import { rateLimited } from "../../../rateLimit";

type Context = { params: Promise<{ id: string }> };

const siteOrigin = (request: Request): string =>
  (process.env.AUTH_URL ?? new URL(request.url).origin).replace(/\/$/, "");

function keepRecord(checkId: string, { friendId, amountCents, status }: TextResult): Promise<void> {
  if (status === "sent") return recordText(checkId, friendId, amountCents);
  if (status === "optedOut") return clearTextConsent(friendId);
  return Promise.resolve();
}

export async function POST(request: Request, { params }: Context) {
  const user = await currentUser();
  if (user === null) return new Response(null, { status: 401 });
  if (textingStatus(user.email) !== "ready") return new Response(null, { status: 403 });
  if (rateLimited(`texts:${user.id}`, 10)) return new Response(null, { status: 429 });
  const { id } = await params;
  const check = await loadCheck(id);
  const send = twilioSender();
  if (check === null || send === null) return new Response(null, { status: 404 });
  const friends = await listFriends(user.id);
  const friendIds = friends.map((friend) => friend.id);
  const [sent, before] = await Promise.all([sentForCheck(id, friendIds), textedBefore(friendIds)]);
  const origin = siteOrigin(request);
  const links = savedCheckLinks(id);
  const plan = planTexts({
    check,
    personUrl: (personId) => `${origin}${links.person(personId)}`,
    friends,
    sentForCheck: sent,
    textedBefore: before,
  });
  const results = await sendTexts(plan.texts, send);
  await Promise.all(results.map((result) => keepRecord(id, result)));
  return Response.json({
    results: results.map(({ name, status }) => ({ name, status })),
    alreadySent: plan.alreadySent,
  });
}
