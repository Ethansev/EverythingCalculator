import { describe, it, expect } from "vitest";
import { firstName } from "./firstName";

describe("firstName", () => {
  it.each([
    { name: "takes the first word of a full name", full: "Sample  Payer", expected: "Sample" },
    { name: "keeps a single name", full: "Sample", expected: "Sample" },
    { name: "has nothing for a blank name", full: "   ", expected: null },
    { name: "has nothing when the account has no name", full: null, expected: null },
  ])("$name", ({ full, expected }) => {
    expect(firstName(full)).toBe(expected);
  });
});
