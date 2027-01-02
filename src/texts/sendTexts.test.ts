import { describe, expect, it } from "vitest";
import { sendTexts } from "./sendTexts";
import type { TextSender } from "./sendTexts";

const text = (name: string) => ({ friendId: `f-${name}`, name, to: `+1555010${name.length}000`, amountCents: 1000, body: `${name}, you owe` });

describe("sendTexts", () => {
  it("reports each friend's outcome and keeps going after a failure", async () => {
    const sent: string[] = [];
    const sender: TextSender = async (to, body) => {
      if (body.startsWith("Aya")) throw new Error("carrier refused");
      if (body.startsWith("Sam")) return "optedOut";
      sent.push(to);
      return "sent";
    };
    const results = await sendTexts([text("Jo"), text("Aya"), text("Sam"), text("Noor")], sender);
    expect(results.map(({ name, status }) => ({ name, status }))).toEqual([
      { name: "Jo", status: "sent" },
      { name: "Aya", status: "failed" },
      { name: "Sam", status: "optedOut" },
      { name: "Noor", status: "sent" },
    ]);
    expect(sent).toHaveLength(2);
  });
});
