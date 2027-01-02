import { describe, it, expect } from "vitest";
import { savedCheckLinks, tokenCheckLinks } from "./checkLinks";

describe("check links", () => {
  it.each([
    {
      name: "a saved check is a short path with the person after it",
      links: savedCheckLinks("k3x9p2m7"),
      group: "/c/k3x9p2m7",
      full: "/c/k3x9p2m7?all=1",
      second: "/c/k3x9p2m7/2",
      rememberPath: "/c/k3x9p2m7",
    },
    {
      name: "an unsaved check carries itself in the query and remembers nobody",
      links: tokenCheckLinks("abc_123"),
      group: "/meal/check?d=abc_123",
      full: "/meal/check?d=abc_123",
      second: "/meal/check?d=abc_123&p=2",
      rememberPath: null,
    },
  ])("$name", ({ links, group, full, second, rememberPath }) => {
    expect(links.group).toBe(group);
    expect(links.full).toBe(full);
    expect(links.person("2")).toBe(second);
    expect(links.rememberPath).toBe(rememberPath);
  });

  it.each([
    {
      name: "a saved check's personal link carries the friend's invite",
      links: savedCheckLinks("k3x9p2m7"),
      expected: "/c/k3x9p2m7/2?f=abcdefgh23456789",
    },
    {
      name: "a check that travels in its link leaves the invite out",
      links: tokenCheckLinks("TOKEN"),
      expected: "/meal/check?d=TOKEN&p=2",
    },
  ])("$name", ({ links, expected }) => {
    expect(links.person("2", "abcdefgh23456789")).toBe(expected);
  });
});
