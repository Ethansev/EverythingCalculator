import { useMemo, useReducer, useState } from "react";
import type { Charge, Person, ReceiptItem } from "@/types/meal";
import { toIsoDate } from "@/utils/meal/checkDate";
import { cleanNote } from "@/utils/meal/checkData";
import type { SharedCheck } from "@/utils/meal/checkWire";
import { scannedItemsToReceiptItems } from "@/utils/meal/receiptScan";
import type { ScannedReceipt } from "@/utils/meal/receiptScan";
import type { Me } from "../account/useMe";
import { EMPTY_CHECK_DRAFT, checkDraftReducer, scannedTotal } from "./checkDraftReducer";
import type { DraftSnapshot } from "./draftStorage";
import { payerPayment } from "./payerPayment";
import type { PaySource } from "./payerPayment";

const DEFAULT_TITLE = "Dinner";
const MAX_TITLE_LENGTH = 120;

/** The check being built: people, items, charges and the details sent with it. */
export function useCheckDraft(me: Me | null, restored: DraftSnapshot | null) {
  const [participants, setParticipants] = useState<Person[]>(restored?.people ?? []);
  const [check, dispatch] = useReducer(
    checkDraftReducer,
    restored === null
      ? EMPTY_CHECK_DRAFT
      : { items: restored.items, charges: restored.charges, scans: restored.scans }
  );
  const { items, charges } = check;
  const [title, setTitle] = useState(restored?.title ?? DEFAULT_TITLE);
  const [date, setDate] = useState<string | null>(() =>
    restored === null ? toIsoDate(new Date()) : restored.date
  );
  const [paidBy, setPaidBy] = useState<string | null>(restored?.paidBy ?? null);
  const [note, setNote] = useState(restored?.note ?? "");
  const [venmoHandle, setVenmoHandle] = useState(restored?.venmoHandle ?? "");
  const [paySource, setPaySource] = useState<PaySource>(restored?.paySource ?? "auto");
  const [leftOff, setLeftOff] = useState<string[]>(restored?.leftOff ?? []);

  const payerName = participants.find((person) => person.id === paidBy)?.name ?? null;
  const payment = useMemo(
    () => payerPayment({ payerName, typedVenmo: venmoHandle, paySource, leftOff, me }),
    [payerName, venmoHandle, paySource, leftOff, me]
  );

  const sentNote = cleanNote(note);
  const sharedCheck = useMemo<SharedCheck>(
    () => ({
      title: title.trim().slice(0, MAX_TITLE_LENGTH) || DEFAULT_TITLE,
      paymentMethods: payment.methods,
      data: {
        people: participants,
        items,
        charges,
        ...(date !== null ? { date } : {}),
        ...(paidBy !== null ? { paidBy } : {}),
        ...(sentNote !== undefined ? { note: sentNote } : {}),
      },
    }),
    [title, payment, participants, items, charges, date, paidBy, sentNote]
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
    note,
    setNote,
    paidBy,
    setPaidBy: (personId: string | null) => {
      setPaidBy(personId);
      setPaySource("auto");
    },
    venmoHandle,
    setVenmoHandle,
    payment,
    paySource,
    setPaySource,
    leftOff,
    togglePaymentMethod: (key: string) =>
      setLeftOff((keys) => (keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key])),
    scans: check.scans,
    sharedCheck,
  };
}
