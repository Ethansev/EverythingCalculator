import { describe, it, expect } from "vitest";
import { cleanNote, parseCheckData } from "./checkData";

const valid = {
  people: [{ id: "a", name: "Alice", color: "#3B82F6" }],
  items: [{ id: "i1", name: "Salad", price: 12.5, assignedTo: ["a"] }],
  charges: [{ id: "c1", kind: "tax", label: "Tax", mode: "amount", value: 1.05 }],
};

describe("parseCheckData", () => {
  it("accepts a valid check body", () => {
    expect(parseCheckData(valid)).toEqual(valid);
  });

  it("round-trips exact splits, targeted charges, the meal date and the payer", () => {
    const withExtras = {
      ...valid,
      items: [{ ...valid.items[0], exactSplits: { a: 12.5 } }],
      charges: [{ ...valid.charges[0], appliesTo: ["a"] }],
      date: "2026-12-31",
      paidBy: "a",
      note: "Thanks for coming!",
    };
    expect(parseCheckData(withExtras)).toEqual(withExtras);
  });

  it("round-trips a line's quantity and the units each person holds", () => {
    const withUnits = {
      ...valid,
      items: [{ ...valid.items[0], quantity: 3, units: { a: 2 } }],
    };
    expect(parseCheckData(withUnits)).toEqual(withUnits);
  });

  it("drops fields it does not know", () => {
    expect(parseCheckData({ ...valid, surprise: true })).toEqual(valid);
  });

  it.each([
    { name: "something that is not an object", payload: 5 },
    { name: "a body without people", payload: { items: [], charges: [] } },
    { name: "a person without a color", payload: { ...valid, people: [{ id: "a", name: "A" }] } },
    {
      name: "an item priced with text",
      payload: { ...valid, items: [{ id: "i", name: "x", price: "5", assignedTo: [] }] },
    },
    {
      name: "a charge of an unknown kind",
      payload: { ...valid, charges: [{ id: "c", kind: "service", label: "F", mode: "amount", value: 1 }] },
    },
    {
      name: "a quantity that is not a whole number",
      payload: { ...valid, items: [{ ...valid.items[0], quantity: 1.5 }] },
    },
    {
      name: "a quantity past the limit",
      payload: { ...valid, items: [{ ...valid.items[0], quantity: 51 }] },
    },
    {
      name: "units that are not whole numbers of one or more",
      payload: { ...valid, items: [{ ...valid.items[0], quantity: 3, units: { a: 0 } }] },
    },
    { name: "a date that is not a calendar day", payload: { ...valid, date: "2026-02-30" } },
    { name: "a payer that is not an id", payload: { ...valid, paidBy: 7 } },
    { name: "a note that is not text", payload: { ...valid, note: 7 } },
    { name: "an empty note", payload: { ...valid, note: "  " } },
    { name: "a note past the length limit", payload: { ...valid, note: "a".repeat(201) } },
  ])("rejects $name", ({ payload }) => {
    expect(parseCheckData(payload)).toBeNull();
  });
});

describe("cleanNote", () => {
  it.each([
    { name: "a note is trimmed", typed: "  Thanks for coming!  ", expected: "Thanks for coming!" },
    { name: "nothing typed is no note", typed: "   ", expected: undefined },
    { name: "a long note is cut at the limit", typed: "a".repeat(250), expected: "a".repeat(200) },
  ])("$name", ({ typed, expected }) => {
    expect(cleanNote(typed)).toBe(expected);
  });
});
