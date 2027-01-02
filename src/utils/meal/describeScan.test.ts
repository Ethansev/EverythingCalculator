import { describe, it, expect } from "vitest";
import { describeScan } from "./describeScan";
import type { ScannedReceipt } from "./receiptScan";

const empty: ScannedReceipt = {
  items: [],
  tax: null,
  tip: null,
  gratuity: null,
  discount: null,
  total: null,
  merchant: null,
  date: null,
};
const tea = { name: "Tea", price: 2.99, quantity: 3 };

describe("describeScan", () => {
  it.each([
    { name: "one item", scan: { ...empty, items: [tea] }, expected: "1 item" },
    {
      name: "an itemized receipt counts lines, not its charges",
      scan: { ...empty, items: [tea, tea], tax: 0.5 },
      expected: "2 items",
    },
    { name: "a card slip names its tip", scan: { ...empty, tip: 13.04 }, expected: "Tip $13.04" },
    {
      name: "a card slip with several charges lists each",
      scan: { ...empty, tax: 7.61, tip: 13.04 },
      expected: "Tax $7.61, Tip $13.04",
    },
    { name: "a photo with nothing usable", scan: empty, expected: "Nothing to add" },
  ])("$name", ({ scan, expected }) => {
    expect(describeScan(scan)).toBe(expected);
  });
});
