import type { Charge, ChargeKind, ReceiptItem } from "@/types/meal";
import { CHARGE_KINDS, combineScans } from "@/utils/meal/combineScans";
import type { ChargeCents } from "@/utils/meal/combineScans";
import { keepAssignees } from "@/utils/meal/itemUnits";
import type { ScannedReceipt } from "@/utils/meal/receiptScan";

export type AppliedScan = {
  id: string;
  scan: ScannedReceipt;
  itemIds: string[];
};

export type CheckDraftState = {
  items: ReceiptItem[];
  charges: Charge[];
  scans: AppliedScan[];
};

export type CheckDraftAction =
  | { type: "itemsChanged"; items: ReceiptItem[] }
  | { type: "chargesChanged"; charges: Charge[] }
  | { type: "peopleChanged"; personIds: string[] }
  | {
      type: "scanAdded";
      id: string;
      scan: ScannedReceipt;
      items: ReceiptItem[];
      chargeIds: Record<ChargeKind, string>;
    }
  | { type: "scanRemoved"; id: string };

export const EMPTY_CHECK_DRAFT: CheckDraftState = { items: [], charges: [], scans: [] };

const CHARGE_LABELS: Record<ChargeKind, string> = {
  tax: "Tax",
  tip: "Tip",
  gratuity: "Gratuity",
  discount: "Discount",
};

function chargeCentsOf(scans: AppliedScan[]): ChargeCents {
  return combineScans(scans.map((applied) => applied.scan)).chargeCents;
}

function moveCharges(
  charges: Charge[],
  before: ChargeCents,
  after: ChargeCents,
  newIds: Record<ChargeKind, string> | null
): Charge[] {
  let next = charges;
  for (const kind of CHARGE_KINDS) {
    const delta = after[kind] - before[kind];
    if (delta === 0) continue;
    const existing = next.find((charge) => charge.kind === kind && charge.mode === "amount");
    if (existing) {
      const cents = Math.round(existing.value * 100) + delta;
      next =
        cents <= 0
          ? next.filter((charge) => charge !== existing)
          : next.map((charge) => (charge === existing ? { ...charge, value: cents / 100 } : charge));
    } else if (delta > 0 && newIds) {
      const rank = CHARGE_KINDS.indexOf(kind);
      const later = next.findIndex((charge) => CHARGE_KINDS.indexOf(charge.kind) > rank);
      const at = later === -1 ? next.length : later;
      next = [
        ...next.slice(0, at),
        { id: newIds[kind], kind, label: CHARGE_LABELS[kind], mode: "amount", value: delta / 100 },
        ...next.slice(at),
      ];
    }
  }
  return next;
}

function withoutPeople(state: CheckDraftState, personIds: string[]): CheckDraftState {
  const valid = new Set(personIds);
  return {
    ...state,
    items: state.items.map((item) => {
      const kept = item.assignedTo.filter((id) => valid.has(id));
      return kept.length === item.assignedTo.length ? item : keepAssignees(item, kept);
    }),
    charges: state.charges.map((charge) => {
      if (!charge.appliesTo) return charge;
      const kept = charge.appliesTo.filter((id) => valid.has(id));
      const normalized =
        kept.length === 0 || kept.length === personIds.length ? undefined : kept;
      if (charge.appliesTo.length === kept.length && normalized !== undefined) return charge;
      return { ...charge, appliesTo: normalized };
    }),
  };
}

export function checkDraftReducer(
  state: CheckDraftState,
  action: CheckDraftAction
): CheckDraftState {
  switch (action.type) {
    case "itemsChanged":
      return { ...state, items: action.items };
    case "chargesChanged":
      return { ...state, charges: action.charges };
    case "peopleChanged":
      return withoutPeople(state, action.personIds);
    case "scanAdded": {
      if (state.scans.some((applied) => applied.id === action.id)) return state;
      const scans = [
        ...state.scans,
        { id: action.id, scan: action.scan, itemIds: action.items.map((item) => item.id) },
      ];
      return {
        items: [...state.items, ...action.items],
        charges: moveCharges(
          state.charges,
          chargeCentsOf(state.scans),
          chargeCentsOf(scans),
          action.chargeIds
        ),
        scans,
      };
    }
    case "scanRemoved": {
      const removed = state.scans.find((applied) => applied.id === action.id);
      if (!removed) return state;
      const scans = state.scans.filter((applied) => applied !== removed);
      const itemIds = new Set(removed.itemIds);
      return {
        items: state.items.filter((item) => !itemIds.has(item.id)),
        charges: moveCharges(state.charges, chargeCentsOf(state.scans), chargeCentsOf(scans), null),
        scans,
      };
    }
  }
}

export function scannedTotal(state: CheckDraftState): number | null {
  return combineScans(state.scans.map((applied) => applied.scan)).total;
}
