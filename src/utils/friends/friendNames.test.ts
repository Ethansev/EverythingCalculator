import { describe, expect, it } from "vitest";
import { cleanFriendName, friendsToOffer } from "./friendNames";

describe("cleanFriendName", () => {
  it.each([
    { name: "a plain name is kept", raw: "Aya", expected: "Aya" },
    { name: "outer and doubled spaces are removed", raw: "  Mary   Ann ", expected: "Mary Ann" },
    { name: "an empty name is refused", raw: "   ", expected: null },
    { name: "a name past forty characters is refused", raw: "a".repeat(41), expected: null },
    { name: "anything but text is refused", raw: 7, expected: null },
  ])("$name", ({ raw, expected }) => {
    expect(cleanFriendName(raw)).toBe(expected);
  });
});

describe("friendsToOffer", () => {
  it.each([
    { name: "every friend is offered on an empty check", onCheck: [], expected: ["Aya", "Joel"] },
    { name: "a friend already on the check is left out", onCheck: ["Joel"], expected: ["Aya"] },
    { name: "letter case and outer spaces are ignored", onCheck: [" aya "], expected: ["Joel"] },
  ])("$name", ({ onCheck, expected }) => {
    expect(friendsToOffer(["Aya", "Joel"], onCheck)).toEqual(expected);
  });
});
