import { describe, it, expect } from "vitest";
import { combineScans } from "./combineScans";
import type { ScannedReceipt } from "./receiptScan";

function scan(overrides: Partial<ScannedReceipt>): ScannedReceipt {
  return {
    items: [],
    tax: null,
    tip: null,
    gratuity: null,
    discount: null,
    total: null,
    merchant: null,
    date: null,
    ...overrides,
  };
}

const dumplings = { name: "Dumplings", price: 86.92, quantity: 1 };
const itemized = scan({ items: [dumplings], tax: 7.61, total: 94.53 });
const cardSlip = scan({ tip: 13.04, total: 107.57 });
const none = { tax: 0, tip: 0, gratuity: 0, discount: 0 };

describe("combineScans", () => {
  it.each([
    {
      name: "no receipts",
      scans: [],
      chargeCents: none,
      total: null,
    },
    {
      name: "an itemized receipt alone",
      scans: [itemized],
      chargeCents: { ...none, tax: 761 },
      total: 94.53,
    },
    {
      name: "a card slip adds its tip to the itemized receipt",
      scans: [itemized, cardSlip],
      chargeCents: { ...none, tax: 761, tip: 1304 },
      total: 107.57,
    },
    {
      name: "the card slip scanned first gives the same result",
      scans: [cardSlip, itemized],
      chargeCents: { ...none, tax: 761, tip: 1304 },
      total: 107.57,
    },
    {
      name: "tax restated on the card slip is not counted twice",
      scans: [itemized, scan({ tax: 7.61, tip: 13.04, total: 107.57 })],
      chargeCents: { ...none, tax: 761, tip: 1304 },
      total: 107.57,
    },
    {
      name: "two itemized receipts add up",
      scans: [itemized, scan({ items: [dumplings], tax: 2, gratuity: 5, total: 40 })],
      chargeCents: { ...none, tax: 961, gratuity: 500 },
      total: 134.53,
    },
    {
      name: "a discount on the card slip lowers the total",
      scans: [itemized, scan({ discount: 4.53 })],
      chargeCents: { ...none, tax: 761, discount: 453 },
      total: 90,
    },
    {
      name: "a card slip alone keeps its own total",
      scans: [cardSlip],
      chargeCents: { ...none, tip: 1304 },
      total: 107.57,
    },
    {
      name: "an itemized receipt without a total falls back to the card slip",
      scans: [scan({ items: [dumplings], tax: 7.61 }), cardSlip],
      chargeCents: { ...none, tax: 761, tip: 1304 },
      total: 107.57,
    },
    {
      name: "no readable total anywhere",
      scans: [scan({ items: [dumplings] }), scan({ tip: 5 })],
      chargeCents: { ...none, tip: 500 },
      total: null,
    },
  ])("$name", ({ scans, chargeCents, total }) => {
    expect(combineScans(scans)).toEqual({ chargeCents, total });
  });
});
