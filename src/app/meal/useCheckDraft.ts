import { useMemo, useState } from "react";
import type { Charge, Person, ReceiptItem } from "@/types/meal";
import { toIsoDate } from "@/utils/meal/checkDate";
import type { SharedCheck } from "@/utils/meal/checkLink";
import {
  scannedChargesToCharges,
  scannedItemsToReceiptItems,
} from "@/utils/meal/receiptScan";
import type { ScannedReceipt } from "@/utils/meal/receiptScan";
import { normalizeVenmoHandle } from "@/utils/meal/venmoLink";

const DEFAULT_TITLE = "Dinner";
const MAX_TITLE_LENGTH = 120;

/** The check being built: people, items, charges and the details sent with it. */
export function useCheckDraft() {
  const [participants, setParticipants] = useState<Person[]>([]);
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [charges, setCharges] = useState<Charge[]>([]);
  const [scannedTotal, setScannedTotal] = useState<number | null>(null);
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

  const applyScan = (scan: ScannedReceipt) => {
    setItems(scannedItemsToReceiptItems(scan.items, () => crypto.randomUUID()));
    setCharges(scannedChargesToCharges(scan, () => crypto.randomUUID()));
    setScannedTotal(scan.total);
    const { merchant } = scan;
    if (merchant !== null) {
      setTitle((current) => (current === DEFAULT_TITLE ? merchant : current));
    }
    if (scan.date !== null) setDate(scan.date);
  };

  const changeParticipants = (next: Person[]) => {
    const validIds = new Set(next.map((p) => p.id));
    setItems((prev) =>
      prev.map((item) => {
        const kept = item.assignedTo.filter((id) => validIds.has(id));
        return kept.length === item.assignedTo.length
          ? item
          : { ...item, assignedTo: kept, exactSplits: undefined };
      })
    );
    setCharges((prev) =>
      prev.map((charge) => {
        if (!charge.appliesTo) return charge;
        const kept = charge.appliesTo.filter((id) => validIds.has(id));
        const normalized =
          kept.length === 0 || kept.length === next.length ? undefined : kept;
        if (charge.appliesTo.length === kept.length && normalized !== undefined) return charge;
        return { ...charge, appliesTo: normalized };
      })
    );
    setPaidBy((current) => (current !== null && validIds.has(current) ? current : null));
    setParticipants(next);
  };

  return {
    participants,
    changeParticipants,
    items,
    setItems,
    charges,
    setCharges,
    scannedTotal,
    applyScan,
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
