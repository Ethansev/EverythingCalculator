import { describe, it, expect } from "vitest";
import { parseCheckWire, toCheckWire } from "./checkWire";
import type { SharedCheck } from "./checkWire";

const check: SharedCheck = {
  title: "Nobu Malibu",
  paymentMethods: [
    { kind: "venmo", handle: "sample-payer" },
    { kind: "zelle", handle: "(555) 010-0199" },
  ],
  data: {
    people: [
      { id: "1798800000001", name: "Ethan", color: "#3B82F6" },
      { id: "1798800000002", name: "Sam", color: "#EF4444" },
    ],
    items: [{ id: "a-long-id", name: "Udon", price: 15, assignedTo: ["1798800000002"] }],
    charges: [],
    paidBy: "1798800000001",
  },
};

const wire = toCheckWire(check);

describe("toCheckWire", () => {
  it("renumbers ids so the second person is person 2", () => {
    expect(wire.d.people.map((p) => p.id)).toEqual(["1", "2"]);
    expect(wire.d.items[0].assignedTo).toEqual(["2"]);
    expect(wire.d.paidBy).toBe("1");
  });
});

describe("parseCheckWire", () => {
  it("reads back what toCheckWire wrote", () => {
    expect(parseCheckWire(JSON.parse(JSON.stringify(wire)))).toEqual({
      title: "Nobu Malibu",
      paymentMethods: check.paymentMethods,
      data: wire.d,
    });
  });

  it.each([
    { name: "a check with no title", value: { ...wire, t: "" } },
    { name: "a title longer than 120 characters", value: { ...wire, t: "x".repeat(121) } },
    { name: "a Venmo handle with a slash in it", value: { ...wire, m: [{ kind: "venmo", handle: "pay/me" }] } },
    { name: "payment methods that are not a list", value: { ...wire, m: "venmo" } },
    { name: "a check with neither payment methods nor the older Venmo field", value: { t: wire.t, d: wire.d } },
    { name: "people that are not a list", value: { ...wire, d: { ...wire.d, people: "Sam" } } },
    { name: "something that is not an object", value: "check" },
  ])("rejects $name", ({ value }) => {
    expect(parseCheckWire(value)).toBeNull();
  });

  it.each([
    {
      name: "reads an older check's Venmo handle as its one payment method",
      value: { t: wire.t, v: "sample-payer", d: wire.d },
      expected: [{ kind: "venmo", handle: "sample-payer" }],
    },
    {
      name: "reads an older check with no Venmo handle as having no payment methods",
      value: { t: wire.t, v: null, d: wire.d },
      expected: [],
    },
    {
      name: "accepts a check with no payment methods",
      value: { ...wire, m: [] },
      expected: [],
    },
  ])("$name", ({ value, expected }) => {
    expect(parseCheckWire(value)?.paymentMethods).toEqual(expected);
  });

  it("rejects an older check whose Venmo handle has a slash in it", () => {
    expect(parseCheckWire({ t: wire.t, v: "pay/me", d: wire.d })).toBeNull();
  });
});
