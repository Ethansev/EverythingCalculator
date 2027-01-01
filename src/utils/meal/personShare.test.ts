import { describe, it, expect } from "vitest";
import { buildPersonView, formatNameList, personShareMessage } from "./personShare";
import type { CheckData } from "./checkData";

const check: CheckData = {
  people: [
    { id: "e", name: "Ethan", color: "#111111" },
    { id: "s", name: "Sam", color: "#222222" },
    { id: "j", name: "Jo", color: "#333333" },
  ],
  items: [
    { id: "i1", name: "Ramen", price: 18, assignedTo: ["e"] },
    { id: "i2", name: "Gyoza", price: 9, assignedTo: ["s", "j"] },
    { id: "i3", name: "Udon", price: 15, assignedTo: ["s"] },
  ],
  charges: [{ id: "c1", kind: "tip", label: "Tip", mode: "amount", value: 8.4 }],
  paidBy: "e",
};

describe("buildPersonView", () => {
  it("tells a friend what they owe and who to pay", () => {
    const view = buildPersonView(check, "s");
    expect(view).toMatchObject({
      role: "owes",
      person: { id: "s", name: "Sam" },
      payer: { id: "e", name: "Ethan" },
    });
    expect(view?.breakdown.itemShares.map((s) => [s.itemName, s.amount])).toEqual([
      ["Gyoza", 4.5],
      ["Udon", 15],
    ]);
    expect(view?.breakdown.total).toBe(23.4);
  });

  it("names who each shared item was split with", () => {
    const view = buildPersonView(
      {
        ...check,
        items: [
          { id: "i1", name: "Ramen", price: 18, assignedTo: ["s"] },
          { id: "i2", name: "Gyoza", price: 9, assignedTo: ["s", "j"] },
          { id: "i3", name: "Edamame", price: 6, assignedTo: ["e", "s", "j"] },
        ],
      },
      "s"
    );
    expect(view?.lines).toEqual([
      { itemId: "i1", name: "Ramen", amount: 18, sharedWith: [] },
      { itemId: "i2", name: "Gyoza", amount: 4.5, sharedWith: ["Jo"] },
      { itemId: "i3", name: "Edamame", amount: 2, sharedWith: ["Ethan", "Jo"] },
    ]);
  });

  it("tells the payer how much the others owe them", () => {
    const view = buildPersonView(check, "e");
    expect(view).toMatchObject({ role: "payer", person: { id: "e" }, owedByOthers: 28.8 });
  });

  it("leaves the payer unnamed when the check does not record one", () => {
    const withoutPayer: CheckData = {
      people: check.people,
      items: check.items,
      charges: check.charges,
    };
    expect(buildPersonView(withoutPayer, "s")).toMatchObject({ role: "owes", payer: null });
  });

  it("leaves the payer unnamed when the recorded payer was removed", () => {
    expect(buildPersonView({ ...check, paidBy: "gone" }, "s")).toMatchObject({
      role: "owes",
      payer: null,
    });
  });

  it("finds nobody for a link that names a stranger", () => {
    expect(buildPersonView(check, "nobody")).toBeNull();
  });
});

describe("personShareMessage", () => {
  it.each([
    {
      name: "names the payer, place and day",
      input: { name: "Sam", amount: 23.4, title: "Nobu", date: "2026-12-31", payerName: "Ethan" },
      expected: "Sam, you owe Ethan $23.40 for Nobu (Dec 31, 2026).",
    },
    {
      name: "drops the payer when unknown",
      input: { name: "Sam", amount: 23.4, title: "Nobu", date: "2026-12-31", payerName: null },
      expected: "Sam, you owe $23.40 for Nobu (Dec 31, 2026).",
    },
    {
      name: "drops the day when unknown",
      input: { name: "Sam", amount: 23.4, title: "Nobu", date: null, payerName: "Ethan" },
      expected: "Sam, you owe Ethan $23.40 for Nobu.",
    },
  ])("$name", ({ input, expected }) => {
    expect(personShareMessage(input)).toBe(expected);
  });
});

describe("formatNameList", () => {
  it.each([
    { name: "one person", names: ["Jo"], expected: "Jo" },
    { name: "two people", names: ["Jo", "Priya"], expected: "Jo & Priya" },
    { name: "three or more", names: ["Ethan", "Jo", "Priya"], expected: "Ethan, Jo & Priya" },
    { name: "nobody", names: [], expected: "" },
  ])("$name", ({ names, expected }) => {
    expect(formatNameList(names)).toBe(expected);
  });
});
