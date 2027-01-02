import { describe, it, expect } from "vitest";
import type { ReceiptItem } from "@/types/meal";
import { itemLabel, tapPerson, unitsOf, withQuantity } from "./itemUnits";

function beer(overrides: Partial<ReceiptItem> = {}): ReceiptItem {
  return { id: "beer", name: "Beer", price: 21, assignedTo: [], ...overrides };
}

describe("itemLabel", () => {
  it.each([
    { name: "a single unit shows the plain name", item: beer(), expected: "Beer" },
    { name: "several units show the count", item: beer({ quantity: 3 }), expected: "Beer ×3" },
  ])("$name", ({ item, expected }) => {
    expect(itemLabel(item)).toBe(expected);
  });
});

describe("unitsOf", () => {
  it.each([
    { name: "someone not on the line holds nothing", item: beer({ quantity: 3 }), expected: 0 },
    {
      name: "someone on the line holds one unit by default",
      item: beer({ quantity: 3, assignedTo: ["sam"] }),
      expected: 1,
    },
    {
      name: "extra units are counted",
      item: beer({ quantity: 3, assignedTo: ["sam"], units: { sam: 2 } }),
      expected: 2,
    },
    {
      name: "units never exceed the line's quantity",
      item: beer({ quantity: 2, assignedTo: ["sam"], units: { sam: 5 } }),
      expected: 2,
    },
  ])("$name", ({ item, expected }) => {
    expect(unitsOf(item, "sam")).toBe(expected);
  });
});

describe("tapPerson", () => {
  it.each([
    {
      name: "a first tap puts the person on the line",
      item: beer({ quantity: 3 }),
      assignedTo: ["sam"],
      units: 1,
    },
    {
      name: "a second tap on a single-unit line takes them off",
      item: beer({ assignedTo: ["sam", "jo"] }),
      assignedTo: ["jo"],
      units: 0,
    },
    {
      name: "a second tap on a multi-unit line gives another unit",
      item: beer({ quantity: 3, assignedTo: ["sam", "jo"] }),
      assignedTo: ["sam", "jo"],
      units: 2,
    },
    {
      name: "a tap past the quantity takes them off",
      item: beer({ quantity: 3, assignedTo: ["sam", "jo"], units: { sam: 3 } }),
      assignedTo: ["jo"],
      units: 0,
    },
    {
      name: "a long line stops counting at six",
      item: beer({ quantity: 12, assignedTo: ["sam"], units: { sam: 6 } }),
      assignedTo: [],
      units: 0,
    },
  ])("$name", ({ item, assignedTo, units }) => {
    const tapped = tapPerson(item, "sam");
    expect(tapped.assignedTo).toEqual(assignedTo);
    expect(unitsOf(tapped, "sam")).toBe(units);
  });

  it("forgets the units of someone taken off the line", () => {
    const tapped = tapPerson(
      beer({ quantity: 2, assignedTo: ["sam", "jo"], units: { sam: 2, jo: 2 } }),
      "sam"
    );
    expect(tapped.units).toEqual({ jo: 2 });
  });

  it("drops custom amounts, which no longer match", () => {
    const tapped = tapPerson(
      beer({ assignedTo: ["jo"], exactSplits: { jo: 21 } }),
      "sam"
    );
    expect(tapped.exactSplits).toBeUndefined();
  });
});

describe("withQuantity", () => {
  it.each([
    {
      name: "raising the quantity keeps who holds what",
      item: beer({ quantity: 2, assignedTo: ["sam"], units: { sam: 2 } }),
      quantity: 4,
      expected: beer({ quantity: 4, assignedTo: ["sam"], units: { sam: 2 } }),
    },
    {
      name: "lowering it caps the units held",
      item: beer({ quantity: 4, assignedTo: ["sam"], units: { sam: 4 } }),
      quantity: 3,
      expected: beer({ quantity: 3, assignedTo: ["sam"], units: { sam: 3 } }),
    },
    {
      name: "back to one unit it is an ordinary line",
      item: beer({ quantity: 3, assignedTo: ["sam"], units: { sam: 2 } }),
      quantity: 1,
      expected: beer({ assignedTo: ["sam"] }),
    },
    {
      name: "a quantity that is not a whole number counts as one",
      item: beer({ quantity: 3 }),
      quantity: 2.5,
      expected: beer(),
    },
  ])("$name", ({ item, quantity, expected }) => {
    expect(withQuantity(item, quantity)).toEqual(expected);
  });
});
