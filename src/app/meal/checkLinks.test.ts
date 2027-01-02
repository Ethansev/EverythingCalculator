import { describe, it, expect } from "vitest";
import { savedCheckLinks, tokenCheckLinks } from "./checkLinks";

describe("check links", () => {
  it.each([
    {
      name: "a saved check is a short path with the person after it",
      links: savedCheckLinks("k3x9p2m7"),
      whole: "/c/k3x9p2m7",
      second: "/c/k3x9p2m7/2",
    },
    {
      name: "an unsaved check carries itself in the query",
      links: tokenCheckLinks("abc_123"),
      whole: "/meal/check?d=abc_123",
      second: "/meal/check?d=abc_123&p=2",
    },
  ])("$name", ({ links, whole, second }) => {
    expect(links.whole).toBe(whole);
    expect(links.person("2")).toBe(second);
  });
});
