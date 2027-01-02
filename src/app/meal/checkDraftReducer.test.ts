import { describe, it, expect } from "vitest";
import type { Charge, ChargeKind, ReceiptItem } from "@/types/meal";
import type { ScannedReceipt } from "@/utils/meal/receiptScan";
import {
  EMPTY_CHECK_DRAFT,
  checkDraftReducer,
  scannedTotal,
} from "./checkDraftReducer";
import type { CheckDraftAction, CheckDraftState } from "./checkDraftReducer";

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

function item(id: string, price: number, assignedTo: string[] = []): ReceiptItem {
  return { id, name: id, price, assignedTo };
}

function chargeIds(prefix: string): Record<ChargeKind, string> {
  return {
    tax: `${prefix}-tax`,
    tip: `${prefix}-tip`,
    gratuity: `${prefix}-gratuity`,
    discount: `${prefix}-discount`,
  };
}

const addItemized: CheckDraftAction = {
  type: "scanAdded",
  id: "itemized",
  scan: scan({
    items: [
      { name: "Noodles", price: 80, quantity: 1 },
      { name: "Tea", price: 6.92, quantity: 3 },
    ],
    tax: 7.61,
    total: 94.53,
  }),
  items: [item("noodles", 80), item("tea", 6.92)],
  chargeIds: chargeIds("itemized"),
};

const addCardSlip: CheckDraftAction = {
  type: "scanAdded",
  id: "slip",
  scan: scan({ tip: 13.04, total: 107.57 }),
  items: [],
  chargeIds: chargeIds("slip"),
};

function run(actions: CheckDraftAction[], from: CheckDraftState = EMPTY_CHECK_DRAFT) {
  return actions.reduce(checkDraftReducer, from);
}

function summary(state: CheckDraftState) {
  return {
    items: state.items.map((i) => i.id),
    charges: state.charges.map((c: Charge) => `${c.kind} ${c.value.toFixed(2)}`),
    total: scannedTotal(state),
  };
}

describe("checkDraftReducer", () => {
  it.each([
    {
      name: "an itemized receipt brings its items and tax",
      actions: [addItemized],
      expected: { items: ["noodles", "tea"], charges: ["tax 7.61"], total: 94.53 },
    },
    {
      name: "a card slip after it adds the tip",
      actions: [addItemized, addCardSlip],
      expected: {
        items: ["noodles", "tea"],
        charges: ["tax 7.61", "tip 13.04"],
        total: 107.57,
      },
    },
    {
      name: "the card slip first ends at the same lines, tax above tip",
      actions: [addCardSlip, addItemized],
      expected: {
        items: ["noodles", "tea"],
        charges: ["tax 7.61", "tip 13.04"],
        total: 107.57,
      },
    },
    {
      name: "removing the card slip takes the tip back out",
      actions: [addItemized, addCardSlip, { type: "scanRemoved", id: "slip" }],
      expected: { items: ["noodles", "tea"], charges: ["tax 7.61"], total: 94.53 },
    },
    {
      name: "removing the itemized receipt takes its items and tax",
      actions: [addItemized, addCardSlip, { type: "scanRemoved", id: "itemized" }],
      expected: { items: [], charges: ["tip 13.04"], total: 107.57 },
    },
    {
      name: "a second itemized receipt adds to the same tax line",
      actions: [
        addItemized,
        {
          type: "scanAdded",
          id: "bar",
          scan: scan({ items: [{ name: "Beer", price: 20, quantity: 2 }], tax: 2, total: 22 }),
          items: [item("beer", 20)],
          chargeIds: chargeIds("bar"),
        },
      ],
      expected: { items: ["noodles", "tea", "beer"], charges: ["tax 9.61"], total: 116.53 },
    },
    {
      name: "the same receipt id is only applied once",
      actions: [addItemized, addItemized],
      expected: { items: ["noodles", "tea"], charges: ["tax 7.61"], total: 94.53 },
    },
  ] satisfies { name: string; actions: CheckDraftAction[]; expected: unknown }[])(
    "$name",
    ({ actions, expected }) => {
      expect(summary(run(actions))).toEqual(expected);
    }
  );

  it("keeps hand edits when another receipt is added", () => {
    const edited = run([
      addItemized,
      { type: "itemsChanged", items: [item("noodles", 80, ["a", "b"]), item("extra", 5)] },
      {
        type: "chargesChanged",
        charges: [{ id: "itemized-tax", kind: "tax", label: "Tax", mode: "amount", value: 8 }],
      },
      addCardSlip,
    ]);
    expect(edited.items).toEqual([item("noodles", 80, ["a", "b"]), item("extra", 5)]);
    expect(summary(edited).charges).toEqual(["tax 8.00", "tip 13.04"]);
  });

  it("leaves items added by hand when a receipt is removed", () => {
    const state = run([
      addItemized,
      { type: "itemsChanged", items: [item("noodles", 80), item("tea", 6.92), item("extra", 5)] },
      { type: "scanRemoved", id: "itemized" },
    ]);
    expect(summary(state).items).toEqual(["extra"]);
  });

  it("drops a removed person from items and charges", () => {
    const state = run(
      [{ type: "peopleChanged", personIds: ["a", "c"] }],
      {
        ...EMPTY_CHECK_DRAFT,
        items: [
          { ...item("shared", 10, ["a", "b"]), exactSplits: { a: 4, b: 6 } },
          item("solo", 5, ["a"]),
          { ...item("beers", 21, ["a", "b", "c"]), quantity: 3, units: { a: 2, b: 2 } },
        ],
        charges: [
          { id: "t", kind: "tip", label: "Tip", mode: "amount", value: 3, appliesTo: ["a", "b"] },
          { id: "g", kind: "gratuity", label: "Gratuity", mode: "amount", value: 2, appliesTo: ["b"] },
        ],
      }
    );
    expect(state.items).toEqual([
      { ...item("shared", 10, ["a"]), exactSplits: undefined },
      item("solo", 5, ["a"]),
      { ...item("beers", 21, ["a", "c"]), quantity: 3, units: { a: 2 }, exactSplits: undefined },
    ]);
    expect(state.charges.map((c) => c.appliesTo)).toEqual([["a"], undefined]);
  });
});
