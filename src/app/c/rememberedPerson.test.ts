import { describe, expect, it } from "vitest";
import { REMEMBERED_PERSON_COOKIE, rememberPersonCookie } from "./rememberedPerson";

describe("rememberPersonCookie", () => {
  it("is scoped to the one check and lasts a year", () => {
    expect(rememberPersonCookie("/c/k3x9p2m7", "2")).toBe(
      `${REMEMBERED_PERSON_COOKIE}=2; Path=/c/k3x9p2m7; Max-Age=31536000; SameSite=Lax`
    );
  });

  it("escapes a person id that is not cookie-safe", () => {
    expect(rememberPersonCookie("/c/k3x9p2m7", "a;b")).toContain(`${REMEMBERED_PERSON_COOKIE}=a%3Bb;`);
  });
});
