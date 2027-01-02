import { describe, it, expect } from "vitest";
import { normalizePaymentMethod, parsePaymentMethods } from "./paymentMethods";

describe("normalizePaymentMethod", () => {
  it.each([
    { name: "drops the @ from a Venmo handle", kind: "venmo", typed: " @sample-payer ", handle: "sample-payer" },
    { name: "drops the $ from a cashtag", kind: "cashapp", typed: "$SamplePayer", handle: "SamplePayer" },
    { name: "takes the name out of a PayPal.Me link", kind: "paypal", typed: "https://paypal.me/samplepayer", handle: "samplepayer" },
    { name: "keeps a Zelle phone number as typed", kind: "zelle", typed: "(555) 010-0199", handle: "(555) 010-0199" },
    { name: "keeps a Zelle email", kind: "zelle", typed: "payer@example.com", handle: "payer@example.com" },
  ])("$name", ({ kind, typed, handle }) => {
    expect(normalizePaymentMethod(kind, typed)).toEqual({ kind, handle });
  });

  it.each([
    { name: "an empty handle", kind: "venmo", typed: "  " },
    { name: "a Venmo handle with a slash", kind: "venmo", typed: "pay/me" },
    { name: "a cashtag that starts with a digit", kind: "cashapp", typed: "$1abc" },
    { name: "a PayPal name with a space", kind: "paypal", typed: "sample payer" },
    { name: "Zelle details longer than 80 characters", kind: "zelle", typed: "x".repeat(81) },
    { name: "Zelle details with markup in them", kind: "zelle", typed: "<b>555</b>" },
    { name: "a kind that is not offered", kind: "bitcoin", typed: "abc" },
    { name: "a handle that is not text", kind: "venmo", typed: 5 },
  ])("refuses $name", ({ kind, typed }) => {
    expect(normalizePaymentMethod(kind, typed)).toBeNull();
  });
});

describe("parsePaymentMethods", () => {
  it("reads a stored list", () => {
    const stored = [
      { kind: "venmo", handle: "sample-payer" },
      { kind: "zelle", handle: "payer@example.com" },
    ];
    expect(parsePaymentMethods(stored)).toEqual(stored);
  });

  it.each([
    { name: "something that is not a list", value: { kind: "venmo", handle: "a" } },
    { name: "a list with a bad handle in it", value: [{ kind: "venmo", handle: "pay/me" }] },
    { name: "a handle that still has its @", value: [{ kind: "venmo", handle: "@sample-payer" }] },
    { name: "more than six methods", value: Array.from({ length: 7 }, (_, i) => ({ kind: "venmo", handle: `payer${i}` })) },
  ])("refuses $name", ({ value }) => {
    expect(parsePaymentMethods(value)).toBeNull();
  });
});
