import { describe, expect, it } from "vitest";
import { isInviteToken, newInviteToken } from "./inviteToken";

describe("invite tokens", () => {
  it("makes sixteen-character tokens that pass their own check", () => {
    const token = newInviteToken();
    expect(token).toHaveLength(16);
    expect(isInviteToken(token)).toBe(true);
  });

  it.each([
    { name: "a token made by the migration for an older friend", value: "0f3a9c1e5b7d4a6280c4e6f8a1b3d5f7", expected: true },
    { name: "a short guess", value: "abc", expected: false },
    { name: "a path", value: "abcdefgh/../2345", expected: false },
  ])("$name", ({ value, expected }) => {
    expect(isInviteToken(value)).toBe(expected);
  });
});
