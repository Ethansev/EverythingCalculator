import { describe, expect, it } from "vitest";
import { invitesByPerson, linkedFriendMethods } from "./friendLink";
import type { LinkableFriend } from "./friendLink";

const venmo = { kind: "venmo" as const, handle: "jo-friend" };
const friends: LinkableFriend[] = [
  { name: "Jo", phone: null, link: { status: "linked", methods: [venmo] } },
  { name: "Aya", phone: null, link: { status: "open", inviteToken: "abcdefgh23456789" } },
];

describe("linkedFriendMethods", () => {
  it.each([
    { name: "a linked friend's saved methods are found by name", payerName: " jo ", expected: [venmo] },
    { name: "a friend who has not linked has none", payerName: "Aya", expected: [] },
    { name: "someone off the friends list has none", payerName: "Sam", expected: [] },
  ])("$name", ({ payerName, expected }) => {
    expect(linkedFriendMethods(payerName, friends)).toEqual(expected);
  });
});

describe("invitesByPerson", () => {
  it("gives the invite of each person who is a friend still to link", () => {
    const people = [
      { id: "p1", name: "Jo" },
      { id: "p2", name: "aya" },
      { id: "p3", name: "Sam" },
    ];
    expect(invitesByPerson(people, friends)).toEqual({ p2: "abcdefgh23456789" });
  });
});
