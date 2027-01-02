import { describe, expect, it } from "vitest";
import { isTextSender } from "./textingAccess";

describe("isTextSender", () => {
  it.each([
    { name: "an account on the list may send", email: "Payer@Example.com", list: "other@example.com, payer@example.com", allowed: true },
    { name: "an account off the list may not", email: "jo@example.com", list: "payer@example.com", allowed: false },
    { name: "nobody may send when no list is set", email: "payer@example.com", list: undefined, allowed: false },
    { name: "an account without an email may not", email: null, list: "payer@example.com", allowed: false },
    { name: "an empty entry matches nobody", email: "", list: "payer@example.com,,", allowed: false },
  ])("$name", ({ email, list, allowed }) => {
    expect(isTextSender(email, list)).toBe(allowed);
  });
});
