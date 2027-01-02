import { describe, expect, it } from "vitest";
import { inviteView } from "./invite";

const invite = { ownerId: "owner", ownerName: "Sample Payer", friendName: "Jo", linkedUserId: null };

describe("inviteView", () => {
  it.each([
    {
      name: "an unknown link is missing",
      input: { invite: null, viewerId: "jo", alreadyLinkedWithOwner: false },
      expected: { kind: "missing" },
    },
    {
      name: "a signed-out visitor is asked to sign in",
      input: { invite, viewerId: null, alreadyLinkedWithOwner: false },
      expected: { kind: "signedOut", owner: "Sample", friendName: "Jo" },
    },
    {
      name: "the owner sees it is their own link",
      input: { invite, viewerId: "owner", alreadyLinkedWithOwner: false },
      expected: { kind: "own", friendName: "Jo" },
    },
    {
      name: "a signed-in friend is offered the link",
      input: { invite, viewerId: "jo", alreadyLinkedWithOwner: false },
      expected: { kind: "offer", owner: "Sample", friendName: "Jo" },
    },
    {
      name: "the friend who used it sees they are linked",
      input: { invite: { ...invite, linkedUserId: "jo" }, viewerId: "jo", alreadyLinkedWithOwner: true },
      expected: { kind: "linked", owner: "Sample" },
    },
    {
      name: "a friend linked through another entry is not offered a second link",
      input: { invite, viewerId: "jo", alreadyLinkedWithOwner: true },
      expected: { kind: "linked", owner: "Sample" },
    },
    {
      name: "a link someone else used is taken",
      input: { invite: { ...invite, linkedUserId: "sam" }, viewerId: "jo", alreadyLinkedWithOwner: false },
      expected: { kind: "taken" },
    },
    {
      name: "an owner without a name is called your friend",
      input: { invite: { ...invite, ownerName: null }, viewerId: "jo", alreadyLinkedWithOwner: false },
      expected: { kind: "offer", owner: "Your friend", friendName: "Jo" },
    },
  ])("$name", ({ input, expected }) => {
    expect(inviteView(input)).toEqual(expected);
  });
});
