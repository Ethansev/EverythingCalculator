import { describe, expect, it } from "vitest";
import { formatPhone, parsePhone, smsLink } from "./phone";

describe("parsePhone", () => {
  it.each([
    { name: "a ten-digit US number gets the country code", raw: "(555) 010-0199", expected: { ok: true, phone: "+15550100199" } },
    { name: "a US number with a leading 1 is kept", raw: "1 555-010-0199", expected: { ok: true, phone: "+15550100199" } },
    { name: "an international number keeps its own code", raw: "+44 20 7946 0958", expected: { ok: true, phone: "+442079460958" } },
    { name: "nothing typed means no number", raw: "  ", expected: { ok: true, phone: null } },
    { name: "a missing field means no number", raw: null, expected: { ok: true, phone: null } },
    { name: "too few digits is refused", raw: "555-0199", expected: { ok: false } },
    { name: "letters are refused", raw: "call me", expected: { ok: false } },
  ])("$name", ({ raw, expected }) => {
    expect(parsePhone(raw)).toEqual(expected);
  });
});

describe("formatPhone", () => {
  it.each([
    { name: "a US number reads the usual way", phone: "+15550100199", expected: "(555) 010-0199" },
    { name: "any other number is shown as stored", phone: "+442079460958", expected: "+442079460958" },
  ])("$name", ({ phone, expected }) => {
    expect(formatPhone(phone)).toBe(expected);
  });
});

describe("smsLink", () => {
  it("addresses the number and carries the escaped message", () => {
    expect(smsLink("+15550100199", "Jo, you owe $23.00 & a hug")).toBe(
      "sms:+15550100199?&body=Jo%2C%20you%20owe%20%2423.00%20%26%20a%20hug"
    );
  });
});
