import { describe, it, expect } from "vitest";
import { paymentLink } from "./paymentLink";

const bill = { amount: 23.4, title: "Nobu & Co" };

describe("paymentLink", () => {
  it.each([
    {
      name: "Venmo prefills the payer, the exact amount and the check title",
      method: { kind: "venmo" as const, handle: "sample-payer" },
      expected: "https://venmo.com/sample-payer?txn=pay&amount=23.40&note=%F0%9F%A7%BE%20Nobu%20%26%20Co",
    },
    {
      name: "Cash App opens the cashtag with the amount",
      method: { kind: "cashapp" as const, handle: "SamplePayer" },
      expected: "https://cash.app/$SamplePayer/23.40",
    },
    {
      name: "PayPal opens the PayPal.Me page with the amount",
      method: { kind: "paypal" as const, handle: "samplepayer" },
      expected: "https://paypal.me/samplepayer/23.40",
    },
    {
      name: "Zelle has no link, only details to copy",
      method: { kind: "zelle" as const, handle: "(555) 010-0199" },
      expected: null,
    },
  ])("$name", ({ method, expected }) => {
    expect(paymentLink(method, bill)).toBe(expected);
  });
});
