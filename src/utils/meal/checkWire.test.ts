import { describe, it, expect } from "vitest";
import { parseCheckWire, toCheckWire } from "./checkWire";
import type { SharedCheck } from "./checkWire";

const check: SharedCheck = {
  title: "Nobu Malibu",
  venmoHandle: "sample-payer",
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
      venmoHandle: "sample-payer",
      data: wire.d,
    });
  });

  it.each([
    { name: "a check with no title", value: { ...wire, t: "" } },
    { name: "a title longer than 120 characters", value: { ...wire, t: "x".repeat(121) } },
    { name: "a Venmo handle with a slash in it", value: { ...wire, v: "pay/me" } },
    { name: "a missing Venmo field", value: { t: wire.t, d: wire.d } },
    { name: "people that are not a list", value: { ...wire, d: { ...wire.d, people: "Sam" } } },
    { name: "something that is not an object", value: "check" },
  ])("rejects $name", ({ value }) => {
    expect(parseCheckWire(value)).toBeNull();
  });

  it("accepts a check with no Venmo handle", () => {
    expect(parseCheckWire({ ...wire, v: null })?.venmoHandle).toBeNull();
  });
});
