import { describe, expect, it } from "vitest";
import { linkedFriendMethods, textableNames } from "./friendLink";
import type { LinkableFriend } from "./friendLink";

const venmo = { kind: "venmo" as const, handle: "jo-friend" };
const friends: LinkableFriend[] = [
  { name: "Jo", phone: "+15550100142", textConsent: true, link: { status: "linked", methods: [venmo] } },
  { name: "Aya", phone: "+15550100177", textConsent: false, link: { status: "open", inviteToken: "abcdefgh23456789" } },
  { name: "Noor", phone: null, textConsent: false, link: { status: "open", inviteToken: "bcdefgh23456789a" } },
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

describe("textableNames", () => {
  const people = [
    { id: "p1", name: "Sample" },
    { id: "p2", name: "jo" },
    { id: "p3", name: "Aya" },
    { id: "p4", name: "Noor" },
  ];

  it.each([
    { name: "only friends with a number who agreed to texts are named", paidBy: "p1", expected: ["jo"] },
    { name: "the payer is never texted", paidBy: "p2", expected: [] },
  ])("$name", ({ paidBy, expected }) => {
    expect(textableNames(people, paidBy, friends)).toEqual(expected);
  });

  it("names a friend once when two people on the check share the name", () => {
    expect(textableNames([...people, { id: "p5", name: "Jo" }], "p1", friends)).toEqual(["jo"]);
  });
});
