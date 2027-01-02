import { describe, expect, it } from "vitest";
import { cleanFriendName, friendsToOffer, phonesByPerson } from "./friendNames";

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
    const friends = [
      { name: "Aya", phone: null },
      { name: "Joel", phone: "+15550100199" },
    ];
    expect(friendsToOffer(friends, onCheck).map((friend) => friend.name)).toEqual(expected);
  });
});

describe("phonesByPerson", () => {
  const friends = [
    { name: "Aya", phone: null },
    { name: "Joel", phone: "+15550100199" },
  ];

  it.each([
    { name: "a person named like a friend with a number gets it", person: "joel ", expected: { p1: "+15550100199" } },
    { name: "a friend without a number gives nothing", person: "Aya", expected: {} },
    { name: "someone who is not a friend gives nothing", person: "Sam", expected: {} },
  ])("$name", ({ person, expected }) => {
    expect(phonesByPerson([{ id: "p1", name: person }], friends)).toEqual(expected);
  });
});
