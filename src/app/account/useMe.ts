import { useEffect, useState } from "react";
import { isRecord } from "@/utils/meal/receiptScan";
import { parsePaymentMethods } from "@/utils/payments/paymentMethods";
import type { PaymentMethod } from "@/utils/payments/paymentMethods";

export type Me = { firstName: string | null; paymentMethods: PaymentMethod[] };

export type MeState = { status: "loading" } | { status: "signedOut" } | { status: "signedIn"; me: Me };

const SIGNED_OUT: MeState = { status: "signedOut" };

function parseMe(body: unknown): MeState {
  if (!isRecord(body)) return SIGNED_OUT;
  const paymentMethods = parsePaymentMethods(body.paymentMethods);
  if (paymentMethods === null) return SIGNED_OUT;
  const firstName = typeof body.firstName === "string" ? body.firstName : null;
  return { status: "signedIn", me: { firstName, paymentMethods } };
}

let request: Promise<MeState> | null = null;

function loadMe(): Promise<MeState> {
  request ??= fetch("/api/me")
    .then((response) => (response.ok ? response.json() : null))
    .then(parseMe, () => SIGNED_OUT);
  return request;
}

/** One request per page load, shared by every component that asks. */
export function useMe(): MeState {
  const [state, setState] = useState<MeState>({ status: "loading" });
  useEffect(() => {
    let live = true;
    void loadMe().then((loaded) => {
      if (live) setState(loaded);
    });
    return () => {
      live = false;
    };
  }, []);
  return state;
}
