import { describe, it, expect } from "vitest";
import { DRAFT_LIFETIME_MS, readStoredDraft, writeStoredDraft } from "./draftStorage";
import type { DraftSnapshot } from "./draftStorage";

const draft: DraftSnapshot = {
  people: [
    { id: "p1", name: "Sample", color: "#3B82F6" },
    { id: "p2", name: "Jo", color: "#EF4444" },
  ],
  items: [{ id: "i1", name: "Udon", price: 15, assignedTo: ["p1", "p2"], quantity: 2, units: { p1: 2 } }],
  charges: [{ id: "c1", kind: "tip", label: "Tip", mode: "percent", value: 20 }],
  scans: [
    {
      id: "s1",
      itemIds: ["i1"],
      scan: {
        items: [{ name: "Udon", price: 15, quantity: 2 }],
        tax: null,
        tip: null,
        gratuity: null,
        discount: null,
        total: 15,
        merchant: "Sample Diner",
        date: "2027-01-02",
      },
    },
  ],
  title: "Sample Diner",
  date: "2027-01-02",
  paidBy: "p1",
  note: "Thanks for coming!",
  venmoHandle: "@sample-payer",
  paySource: "typed",
  leftOff: ["zelle:(555) 010-0199"],
  step: 4,
  furthestStep: 4,
  start: "scratch",
  saved: { id: "k3x9p2m7", editToken: "secret" },
};

const NOW = 1_800_000_000_000;
const stored = writeStoredDraft(draft, NOW);

describe("stored drafts", () => {
  it("reads back the draft that was written", () => {
    expect(readStoredDraft(stored, NOW + 60_000)).toEqual(draft);
  });

  it("reads a draft that was never saved as a link", () => {
    const unsaved = { ...draft, saved: null, paidBy: null, date: null };
    expect(readStoredDraft(writeStoredDraft(unsaved, NOW), NOW)).toEqual(unsaved);
  });

  it("reads a draft written before notes and left-off methods existed", () => {
    const older = { ...draft, leftOff: undefined, note: undefined };
    expect(readStoredDraft(JSON.stringify({ at: NOW, draft: older }), NOW)).toEqual({
      ...draft,
      leftOff: [],
      note: "",
    });
  });

  it.each([
    { name: "nothing stored", raw: null, at: NOW },
    { name: "a draft left alone for longer than its lifetime", raw: stored, at: NOW + DRAFT_LIFETIME_MS + 1 },
    { name: "text that is not JSON", raw: "{oops", at: NOW },
    { name: "a draft from another version of the page", raw: JSON.stringify({ at: NOW, draft: { people: [] } }), at: NOW },
    {
      name: "a step past the last one",
      raw: writeStoredDraft({ ...draft, step: 9 }, NOW),
      at: NOW,
    },
    {
      name: "a step further than the furthest one reached",
      raw: writeStoredDraft({ ...draft, step: 3, furthestStep: 2 }, NOW),
      at: NOW,
    },
  ])("ignores $name", ({ raw, at }) => {
    expect(readStoredDraft(raw, at)).toBeNull();
  });
});
