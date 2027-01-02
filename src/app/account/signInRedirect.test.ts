import { describe, expect, it } from "vitest";
import { signInRedirect } from "./signInRedirect";

describe("signInRedirect", () => {
  it.each([
    { name: "a check in progress returns through the account page", from: "/meal", expected: "/account?from=/meal" },
    { name: "an invite returns to the invite", from: "/invite/abcdefgh23456789", expected: "/invite/abcdefgh23456789" },
    { name: "an invite path that climbs out is ignored", from: "/invite/../account", expected: "/account" },
    { name: "another site is ignored", from: "https://example.com/invite/abcdefgh23456789", expected: "/account" },
    { name: "nothing given goes to the account page", from: null, expected: "/account" },
  ])("$name", ({ from, expected }) => {
    expect(signInRedirect(from)).toBe(expected);
  });
});
