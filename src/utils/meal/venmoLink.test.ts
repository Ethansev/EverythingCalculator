import { describe, it, expect } from "vitest";
import { normalizeVenmoHandle, venmoPayLink } from "./venmoLink";

describe("venmoPayLink", () => {
  it("prefills the payer, the exact amount and the check title", () => {
    expect(venmoPayLink({ handle: "sample-payer", amount: 23.4, title: "Nobu & Co" })).toBe(
      "https://venmo.com/sample-payer?txn=pay&amount=23.40&note=%F0%9F%A7%BE%20Nobu%20%26%20Co"
    );
  });

  it("has no link to offer when the payer gave no handle", () => {
    expect(venmoPayLink({ handle: null, amount: 23.4, title: "Nobu" })).toBeNull();
  });
});

describe("normalizeVenmoHandle", () => {
  it.each([
    { name: "a plain handle", input: "sample-payer", expected: "sample-payer" },
    { name: "a handle typed with @ and spaces", input: "  @sample_payer ", expected: "sample_payer" },
    { name: "nothing typed", input: "   ", expected: null },
    { name: "something that is not a handle", input: "venmo.com/ethan", expected: null },
  ])("$name", ({ input, expected }) => {
    expect(normalizeVenmoHandle(input)).toBe(expected);
  });
});
