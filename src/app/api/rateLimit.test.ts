import { describe, it, expect, vi, afterEach } from "vitest";
import { clientKey, rateLimited } from "./rateLimit";

afterEach(() => {
  vi.useRealTimers();
});

describe("rateLimited", () => {
  it("lets a caller through until the limit and again once the minute has passed", () => {
    vi.useFakeTimers();
    const hits = Array.from({ length: 4 }, () => rateLimited("limit-then-wait", 3));
    expect(hits).toEqual([false, false, false, true]);
    vi.advanceTimersByTime(60_001);
    expect(rateLimited("limit-then-wait", 3)).toBe(false);
  });

  it("counts each caller separately", () => {
    rateLimited("caller-a", 1);
    expect(rateLimited("caller-a", 1)).toBe(true);
    expect(rateLimited("caller-b", 1)).toBe(false);
  });
});

describe("clientKey", () => {
  it.each([
    {
      name: "uses the address the nearest proxy added",
      forwarded: "203.0.113.9, 198.51.100.7",
      expected: "198.51.100.7",
    },
    { name: "falls back when there is no forwarded address", forwarded: null, expected: "local" },
  ])("$name", ({ forwarded, expected }) => {
    const headers = new Headers();
    if (forwarded !== null) headers.set("x-forwarded-for", forwarded);
    expect(clientKey(new Request("http://localhost/", { headers }))).toBe(expected);
  });
});
