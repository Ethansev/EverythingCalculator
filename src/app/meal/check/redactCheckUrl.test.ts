import { describe, it, expect } from "vitest";
import { redactCheckUrl } from "./redactCheckUrl";

describe("redactCheckUrl", () => {
  it.each([
    {
      name: "removes the check and the person from a shared link",
      url: "https://calculator.ethanwin.com/meal/check?d=abc123&p=2",
      expected: "https://calculator.ethanwin.com/meal/check",
    },
    {
      name: "leaves other pages alone",
      url: "https://calculator.ethanwin.com/car?d=abc123",
      expected: "https://calculator.ethanwin.com/car?d=abc123",
    },
    {
      name: "leaves text that is not a URL alone",
      url: "not a url",
      expected: "not a url",
    },
  ])("$name", ({ url, expected }) => {
    expect(redactCheckUrl(url)).toBe(expected);
  });
});
