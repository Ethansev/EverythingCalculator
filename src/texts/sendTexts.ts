import type { PlannedText } from "./planTexts";

/** optedOut: the carrier refused because this number replied STOP. Anything else that fails throws. */
export type TextSender = (to: string, body: string) => Promise<"sent" | "optedOut">;

export type TextStatus = "sent" | "failed" | "optedOut";

export type TextResult = { friendId: string; name: string; amountCents: number; status: TextStatus };

export async function sendTexts(texts: PlannedText[], send: TextSender): Promise<TextResult[]> {
  const results: TextResult[] = [];
  for (const { friendId, name, amountCents, to, body } of texts) {
    const status = await send(to, body).catch((): TextStatus => "failed");
    results.push({ friendId, name, amountCents, status });
  }
  return results;
}
