import type { Charge, Person, ReceiptItem } from "@/types/meal";
import { parseCheckData } from "@/utils/meal/checkData";
import { isIsoDate } from "@/utils/meal/checkDate";
import { isRecord, parseScannedReceipt } from "@/utils/meal/receiptScan";
import type { AppliedScan } from "./checkDraftReducer";
import type { SavedCheck } from "./checkSaver";
import type { PaySource } from "./payerPayment";

export const STEP_COUNT = 5;
export const DRAFT_LIFETIME_MS = 12 * 60 * 60 * 1000;
const STORAGE_KEY = "meal-draft-v1";

export type DraftStart = "undecided" | "scratch";

/** Everything the wizard needs to carry on after the page is reloaded. */
export type DraftSnapshot = {
  people: Person[];
  items: ReceiptItem[];
  charges: Charge[];
  scans: AppliedScan[];
  title: string;
  date: string | null;
  paidBy: string | null;
  note: string;
  venmoHandle: string;
  paySource: PaySource;
  /** Keys of the account's payment methods kept off this check. */
  leftOff: string[];
  step: number;
  furthestStep: number;
  start: DraftStart;
  saved: SavedCheck | null;
};

const isStep = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value < STEP_COUNT;

const isPaySource = (value: unknown): value is PaySource =>
  value === "auto" || value === "saved" || value === "typed";

function parseScans(value: unknown): AppliedScan[] | null {
  if (!Array.isArray(value)) return null;
  const scans: AppliedScan[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    const { id, itemIds } = entry;
    const scan = parseScannedReceipt(entry.scan);
    if (typeof id !== "string" || scan === null) return null;
    if (!Array.isArray(itemIds) || !itemIds.every((itemId) => typeof itemId === "string")) return null;
    scans.push({ id, scan, itemIds });
  }
  return scans;
}

function parseSaved(value: unknown): SavedCheck | null | undefined {
  if (value === null) return null;
  if (!isRecord(value)) return undefined;
  const { id, editToken } = value;
  return typeof id === "string" && typeof editToken === "string" ? { id, editToken } : undefined;
}

function parseDraft(value: unknown): DraftSnapshot | null {
  if (!isRecord(value)) return null;
  const check = parseCheckData({ people: value.people, items: value.items, charges: value.charges });
  const scans = parseScans(value.scans);
  const saved = parseSaved(value.saved);
  if (check === null || scans === null || saved === undefined) return null;
  const { title, date, paidBy, venmoHandle, paySource, step, furthestStep, start } = value;
  if (typeof title !== "string" || typeof venmoHandle !== "string") return null;
  if (date !== null && !isIsoDate(date)) return null;
  if (paidBy !== null && typeof paidBy !== "string") return null;
  if (!isPaySource(paySource) || !isStep(step) || !isStep(furthestStep) || step > furthestStep) {
    return null;
  }
  if (start !== "undecided" && start !== "scratch") return null;
  const note = value.note ?? "";
  if (typeof note !== "string") return null;
  const leftOff = value.leftOff ?? [];
  if (!Array.isArray(leftOff) || !leftOff.every((key): key is string => typeof key === "string")) return null;
  return {
    people: check.people,
    items: check.items,
    charges: check.charges,
    scans,
    title,
    date,
    paidBy,
    note,
    venmoHandle,
    paySource,
    leftOff,
    step,
    furthestStep,
    start,
    saved,
  };
}

export function writeStoredDraft(draft: DraftSnapshot, now: number): string {
  return JSON.stringify({ at: now, draft });
}

export function readStoredDraft(raw: string | null, now: number): DraftSnapshot | null {
  if (raw === null) return null;
  try {
    const stored: unknown = JSON.parse(raw);
    if (!isRecord(stored) || typeof stored.at !== "number") return null;
    if (now - stored.at > DRAFT_LIFETIME_MS) return null;
    return parseDraft(stored.draft);
  } catch {
    return null;
  }
}

export function loadDraft(): DraftSnapshot | null {
  try {
    return readStoredDraft(window.localStorage.getItem(STORAGE_KEY), Date.now());
  } catch {
    return null;
  }
}

export function saveDraft(draft: DraftSnapshot): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, writeStoredDraft(draft, Date.now()));
  } catch {
    // A full or blocked store only costs the ability to resume.
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing stored is the state we wanted.
  }
}
