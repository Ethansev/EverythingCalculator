import { describe, it, expect } from "vitest";
import { buildPersonView, formatNameList, groupShareMessage, lineNote, personShareMessage } from "./personShare";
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
    expect(view?.lines).toMatchObject([
      { itemId: "i1", name: "Ramen", amount: 18, sharedWith: [], units: null },
      { itemId: "i2", name: "Gyoza", amount: 4.5, sharedWith: ["Jo"], units: null },
      { itemId: "i3", name: "Edamame", amount: 2, sharedWith: ["Ethan", "Jo"], units: null },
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
      input: { name: "Sam", amount: 23.4, title: "Nobu", date: "2026-12-31", payerName: "Ethan", note: null },
      expected: "Sam, you owe Ethan $23.40 for Nobu (Dec 31, 2026).",
    },
    {
      name: "drops the payer when unknown",
      input: { name: "Sam", amount: 23.4, title: "Nobu", date: "2026-12-31", payerName: null, note: null },
      expected: "Sam, you owe $23.40 for Nobu (Dec 31, 2026).",
    },
    {
      name: "drops the day when unknown",
      input: { name: "Sam", amount: 23.4, title: "Nobu", date: null, payerName: "Ethan", note: null },
      expected: "Sam, you owe Ethan $23.40 for Nobu.",
    },
    {
      name: "adds the payer's note after the amount",
      input: { name: "Sam", amount: 23.4, title: "Nobu", date: null, payerName: "Ethan", note: "Thanks for coming!" },
      expected: "Sam, you owe Ethan $23.40 for Nobu. Thanks for coming!",
    },
  ])("$name", ({ input, expected }) => {
    expect(personShareMessage(input)).toBe(expected);
  });
});

describe("groupShareMessage", () => {
  it.each([
    {
      name: "names the place, day and payer",
      input: { title: "Nobu", date: "2026-12-31", payerName: "Ethan", note: null },
      expected: "Nobu (Dec 31, 2026): tap your name to see what you owe Ethan.",
    },
    {
      name: "drops the payer when unknown",
      input: { title: "Nobu", date: "2026-12-31", payerName: null, note: null },
      expected: "Nobu (Dec 31, 2026): tap your name to see what you owe.",
    },
    {
      name: "drops the day when unknown",
      input: { title: "Nobu", date: null, payerName: "Ethan", note: null },
      expected: "Nobu: tap your name to see what you owe Ethan.",
    },
    {
      name: "adds the payer's note at the end",
      input: { title: "Nobu", date: null, payerName: "Ethan", note: "Thanks for coming!" },
      expected: "Nobu: tap your name to see what you owe Ethan. Thanks for coming!",
    },
  ])("$name", ({ input, expected }) => {
    expect(groupShareMessage(input)).toBe(expected);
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

describe("buildPersonView with units", () => {
  const beers: CheckData = {
    ...check,
    items: [
      { id: "i1", name: "Beer", price: 21, quantity: 3, assignedTo: ["s", "j"], units: { s: 2 } },
      { id: "i2", name: "Tea", price: 3, quantity: 3, assignedTo: ["s", "j"] },
      {
        id: "i3",
        name: "Wings",
        price: 10,
        quantity: 2,
        assignedTo: ["s", "j"],
        units: { s: 2 },
        exactSplits: { s: 4, j: 6 },
      },
    ],
  };

  it.each([
    { name: "uneven units say how many of the line are theirs", index: 0, units: { taken: 2, of: 3 } },
    { name: "an even split says nothing about units", index: 1, units: null },
    { name: "custom amounts say nothing about units", index: 2, units: null },
  ])("$name", ({ index, units }) => {
    expect(buildPersonView(beers, "s")?.lines[index].units).toEqual(units);
  });

  it.each([
    {
      name: "an uneven line lists each person's units and amount",
      index: 0,
      price: 21,
      split: [
        { name: "Sam", amount: 14, units: 2, isSelf: true },
        { name: "Jo", amount: 7, units: 1, isSelf: false },
      ],
    },
    {
      name: "an even line lists amounts without units",
      index: 1,
      price: 3,
      split: [
        { name: "Sam", amount: 1.5, units: null, isSelf: true },
        { name: "Jo", amount: 1.5, units: null, isSelf: false },
      ],
    },
    {
      name: "custom amounts are listed as entered",
      index: 2,
      price: 10,
      split: [
        { name: "Sam", amount: 4, units: null, isSelf: true },
        { name: "Jo", amount: 6, units: null, isSelf: false },
      ],
    },
  ])("$name", ({ index, price, split }) => {
    expect(buildPersonView(beers, "s")?.lines[index]).toMatchObject({ price, split });
  });

  it("shows the quantity in the line name", () => {
    expect(buildPersonView(beers, "s")?.lines.map((line) => line.name)).toEqual([
      "Beer ×3",
      "Tea ×3",
      "Wings ×2",
    ]);
  });
});

describe("lineNote", () => {
  const line = { itemId: "i", name: "Beer ×3", amount: 14 };

  it.each([
    { name: "a line of their own needs no note", sharedWith: [], units: null, expected: null },
    { name: "a shared line names the others", sharedWith: ["Jo"], units: null, expected: "with Jo" },
    {
      name: "uneven units come before the names",
      sharedWith: ["Jo"],
      units: { taken: 2, of: 3 },
      expected: "2 of 3, with Jo",
    },
  ])("$name", ({ sharedWith, units, expected }) => {
    expect(lineNote({ ...line, sharedWith, units })).toBe(expected);
  });
});
