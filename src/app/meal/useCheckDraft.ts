import { useMemo, useReducer, useState } from "react";
import type { Charge, Person, ReceiptItem } from "@/types/meal";
import { toIsoDate } from "@/utils/meal/checkDate";
import type { SharedCheck } from "@/utils/meal/checkWire";
import { scannedItemsToReceiptItems } from "@/utils/meal/receiptScan";
import type { ScannedReceipt } from "@/utils/meal/receiptScan";
import { normalizeVenmoHandle } from "@/utils/meal/venmoLink";
import { EMPTY_CHECK_DRAFT, checkDraftReducer, scannedTotal } from "./checkDraftReducer";

const DEFAULT_TITLE = "Dinner";
const MAX_TITLE_LENGTH = 120;

/** The check being built: people, items, charges and the details sent with it. */
export function useCheckDraft() {
  const [participants, setParticipants] = useState<Person[]>([]);
  const [check, dispatch] = useReducer(checkDraftReducer, EMPTY_CHECK_DRAFT);
  const { items, charges } = check;
  const [title, setTitle] = useState(DEFAULT_TITLE);
  const [date, setDate] = useState<string | null>(() => toIsoDate(new Date()));
  const [paidBy, setPaidBy] = useState<string | null>(null);
  const [venmoHandle, setVenmoHandle] = useState("");

  const sharedCheck = useMemo<SharedCheck>(
    () => ({
      title: title.trim().slice(0, MAX_TITLE_LENGTH) || DEFAULT_TITLE,
      venmoHandle: paidBy === null ? null : normalizeVenmoHandle(venmoHandle),
      data: {
        people: participants,
        items,
        charges,
        ...(date !== null ? { date } : {}),
        ...(paidBy !== null ? { paidBy } : {}),
      },
    }),
    [title, venmoHandle, participants, items, charges, date, paidBy]
  );

  const addScan = (id: string, scan: ScannedReceipt) => {
    dispatch({
      type: "scanAdded",
      id,
      scan,
      items: scannedItemsToReceiptItems(scan.items, () => crypto.randomUUID()),
      chargeIds: {
        tax: crypto.randomUUID(),
        tip: crypto.randomUUID(),
        gratuity: crypto.randomUUID(),
        discount: crypto.randomUUID(),
      },
    });
    const { merchant } = scan;
    if (merchant !== null) {
      setTitle((current) => (current === DEFAULT_TITLE ? merchant : current));
    }
    if (scan.date !== null) setDate(scan.date);
  };

  const changeParticipants = (next: Person[]) => {
    const personIds = next.map((person) => person.id);
    dispatch({ type: "peopleChanged", personIds });
    setPaidBy((current) => (current !== null && personIds.includes(current) ? current : null));
    setParticipants(next);
  };

  return {
    participants,
    changeParticipants,
    items,
    setItems: (next: ReceiptItem[]) => dispatch({ type: "itemsChanged", items: next }),
    charges,
    setCharges: (next: Charge[]) => dispatch({ type: "chargesChanged", charges: next }),
    scannedTotal: scannedTotal(check),
    addScan,
    removeScan: (id: string) => dispatch({ type: "scanRemoved", id }),
    title,
    setTitle,
    date,
    setDate,
    paidBy,
    setPaidBy,
    venmoHandle,
    setVenmoHandle,
    sharedCheck,
  };
}
