import { describe, expect, it } from "vitest";
import type { SharedCheck } from "@/utils/meal/checkWire";
import { planTexts } from "./planTexts";

const check: SharedCheck = {
  title: "Nobu",
  paymentMethods: [],
  data: {
    people: [
      { id: "a", name: "Sample", color: "#3B82F6" },
      { id: "b", name: "Jo", color: "#EF4444" },
      { id: "c", name: "Aya", color: "#10B981" },
      { id: "d", name: "Sam", color: "#F59E0B" },
    ],
    items: [{ id: "i1", name: "Black Cod", price: 40, assignedTo: ["a", "b", "c", "d"] }],
    charges: [],
    paidBy: "a",
  },
};
const jo = { id: "f-jo", name: "jo", phone: "+15550100142", textConsent: true };
const aya = { id: "f-aya", name: "Aya", phone: "+15550100177", textConsent: false };
const sam = { id: "f-sam", name: "Sam", phone: null, textConsent: true };
const sample = { id: "f-me", name: "Sample", phone: "+15550100199", textConsent: true };
const personUrl = (personId: string) => `https://example.test/c/k3x9p2m7/${personId}`;
const plan = (overrides: Partial<Parameters<typeof planTexts>[0]> = {}) =>
  planTexts({ check, personUrl, friends: [jo, aya, sam, sample], sentForCheck: {}, textedBefore: [], ...overrides });

describe("planTexts", () => {
  it("texts only friends on the check who have a number and agreed, never the payer", () => {
    expect(plan().texts.map((text) => text.friendId)).toEqual(["f-jo"]);
  });

  it("writes the share message and the person's own link, with how to stop on a first text", () => {
    expect(plan().texts).toEqual([
      {
        friendId: "f-jo",
        name: "Jo",
        to: "+15550100142",
        amountCents: 1000,
        body: "Jo, you owe Sample $10.00 for Nobu. https://example.test/c/k3x9p2m7/2 Reply STOP to stop these texts.",
      },
    ]);
  });

  it("leaves out how to stop for a friend texted before", () => {
    expect(plan({ textedBefore: ["f-jo"] }).texts[0].body).toBe(
      "Jo, you owe Sample $10.00 for Nobu. https://example.test/c/k3x9p2m7/2"
    );
  });

  it.each([
    { name: "a friend already texted this amount is skipped", sentForCheck: { "f-jo": 1000 }, texts: 0, alreadySent: ["Jo"] },
    { name: "a friend whose amount changed is texted again", sentForCheck: { "f-jo": 1250 }, texts: 1, alreadySent: [] },
  ])("$name", ({ sentForCheck, texts, alreadySent }) => {
    const result = plan({ sentForCheck, textedBefore: ["f-jo"] });
    expect(result.texts).toHaveLength(texts);
    expect(result.alreadySent).toEqual(alreadySent);
  });

  it("texts everyone but the payer when a friend paid", () => {
    const joPaid = { ...check, data: { ...check.data, paidBy: "b" } };
    const result = plan({ check: joPaid, friends: [jo, { ...aya, textConsent: true }] });
    expect(result.texts.map((text) => text.body)).toEqual([
      "Aya, you owe Jo $10.00 for Nobu. https://example.test/c/k3x9p2m7/3 Reply STOP to stop these texts.",
    ]);
  });
});
