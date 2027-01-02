import { useEffect, useState } from "react";
import type { Friend } from "@/utils/friends/friendNames";
import { isRecord } from "@/utils/meal/receiptScan";
import { parsePaymentMethods } from "@/utils/payments/paymentMethods";
import type { PaymentMethod } from "@/utils/payments/paymentMethods";

export type Me = { firstName: string | null; paymentMethods: PaymentMethod[]; friends: Friend[] };

export type MeState = { status: "loading" } | { status: "signedOut" } | { status: "signedIn"; me: Me };

const SIGNED_OUT: MeState = { status: "signedOut" };

function parseFriend(value: unknown): Friend[] {
  if (!isRecord(value) || typeof value.name !== "string") return [];
  return [{ name: value.name, phone: typeof value.phone === "string" ? value.phone : null }];
}

function parseMe(body: unknown): MeState {
  if (!isRecord(body)) return SIGNED_OUT;
  const paymentMethods = parsePaymentMethods(body.paymentMethods);
  if (paymentMethods === null) return SIGNED_OUT;
  const firstName = typeof body.firstName === "string" ? body.firstName : null;
  const friends = Array.isArray(body.friends) ? body.friends.flatMap(parseFriend) : [];
  return { status: "signedIn", me: { firstName, paymentMethods, friends } };
}

function loadMe(): Promise<MeState> {
  return fetch("/api/me")
    .then((response) => (response.ok ? response.json() : null))
    .then(parseMe, () => SIGNED_OUT);
}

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
