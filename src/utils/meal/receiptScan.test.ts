import { describe, it, expect } from "vitest";
import { parseScannedReceipt, scannedItemsToReceiptItems } from "./receiptScan";

function makeIdFactory(): () => string {
  let n = 0;
  return () => `id-${++n}`;
}

describe("parseScannedReceipt", () => {
  const valid = {
    items: [{ name: "Beer", price: 13, quantity: 2 }],
    tax: 4.13,
    tip: null,
    gratuity: 18.5,
    discount: null,
    total: 120.63,
  };

  it("accepts a valid payload", () => {
    expect(parseScannedReceipt(valid)).toEqual({ ...valid, merchant: null, date: null });
  });

  it("keeps the printed restaurant name and date", () => {
    const scan = parseScannedReceipt({ ...valid, merchant: "  Nobu Malibu ", date: "2026-12-31" });
    expect(scan).toMatchObject({ merchant: "Nobu Malibu", date: "2026-12-31" });
  });

  it.each([
    { name: "a blank restaurant name", extra: { merchant: "   " }, field: "merchant" as const },
    { name: "a date that is not a calendar day", extra: { date: "2026-02-30" }, field: "date" as const },
    { name: "a date in another format", extra: { date: "Dec 31" }, field: "date" as const },
  ])("reads $name as not printed instead of failing the scan", ({ extra, field }) => {
    const scan = parseScannedReceipt({ ...valid, ...extra });
    expect(scan).not.toBeNull();
    expect(scan?.[field]).toBeNull();
  });

  it("defaults invalid or missing quantity to 1 and trims names", () => {
    const scan = parseScannedReceipt({
      ...valid,
      items: [{ name: "  Salad  ", price: 9.5, quantity: 0 }],
    });
    expect(scan?.items[0]).toEqual({ name: "Salad", price: 9.5, quantity: 1 });
  });

  it("treats missing charge fields as null", () => {
    const scan = parseScannedReceipt({ items: [] });
    expect(scan).toEqual({
      items: [],
      tax: null,
      tip: null,
      gratuity: null,
      discount: null,
      total: null,
      merchant: null,
      date: null,
    });
  });

  const invalidPayloads: [string, unknown][] = [
    ["not an object", "hello"],
    ["null", null],
    ["items not an array", { items: {} }],
    ["item without name", { items: [{ price: 5, quantity: 1 }] }],
    ["item with empty name", { items: [{ name: "  ", price: 5, quantity: 1 }] }],
    ["item with string price", { items: [{ name: "x", price: "5", quantity: 1 }] }],
    ["non-numeric tax", { items: [], tax: "4.13" }],
    ["NaN total", { items: [], total: NaN }],
  ];
  it.each(invalidPayloads)("rejects %s", (_label, payload) => {
    expect(parseScannedReceipt(payload)).toBeNull();
  });
});

describe("scannedItemsToReceiptItems", () => {
  it.each([
    {
      name: "a single unit keeps its name",
      scanned: { name: "Salad", price: 12.5, quantity: 1 },
      expected: { id: "id-1", name: "Salad", price: 12.5, assignedTo: [] },
    },
    {
      name: "several units stay one line at the line price",
      scanned: { name: "Black Tea", price: 2.99, quantity: 3 },
      expected: { id: "id-1", name: "Black Tea", price: 2.99, quantity: 3, assignedTo: [] },
    },
  ])("$name", ({ scanned, expected }) => {
    expect(scannedItemsToReceiptItems([scanned], makeIdFactory())).toEqual([expected]);
  });
});
