import { describe, expect, it } from "vitest";
import { siteHeaderTone } from "./siteHeaderTone";

describe("siteHeaderTone", () => {
  it.each([
    { name: "the home page follows the page theme", pathname: "/", tone: "page" },
    { name: "a calculator follows the page theme", pathname: "/car", tone: "page" },
    { name: "the check wizard sits on the dark backdrop", pathname: "/meal", tone: "backdrop" },
    { name: "the account page sits on the dark backdrop", pathname: "/account", tone: "backdrop" },
    { name: "an invite sits on the dark backdrop", pathname: "/invite/abcdefgh23456789", tone: "backdrop" },
    { name: "a friend's share has no header", pathname: "/c/abcdefgh/2", tone: "hidden" },
    { name: "a shared full check has no header", pathname: "/c/abcdefgh", tone: "hidden" },
    { name: "an old long check link has no header", pathname: "/meal/check", tone: "hidden" },
  ] as const)("$name", ({ pathname, tone }) => {
    expect(siteHeaderTone(pathname)).toBe(tone);
  });
});
