import { normalizePaymentMethod } from "@/utils/payments/paymentMethods";
import type { PaymentMethod } from "@/utils/payments/paymentMethods";
import type { Me } from "../account/useMe";

/** auto: the account's methods when the payer has the account's first name. */
export type PaySource = "auto" | "saved" | "typed";

export type PayerPayment = {
  source: "saved" | "typed";
  methods: PaymentMethod[];
  canSwitch: boolean;
};

const sameName = (a: string, b: string | null) =>
  b !== null && a.trim().toLowerCase() === b.trim().toLowerCase();

export function payerPayment(input: {
  payerName: string | null;
  typedVenmo: string;
  paySource: PaySource;
  me: Me | null;
}): PayerPayment {
  const { payerName, typedVenmo, paySource, me } = input;
  if (payerName === null) return { source: "typed", methods: [], canSwitch: false };
  const typed = normalizePaymentMethod("venmo", typedVenmo);
  const typedMethods = typed === null ? [] : [typed];
  if (me === null || me.paymentMethods.length === 0) {
    return { source: "typed", methods: typedMethods, canSwitch: false };
  }
  const useSaved =
    paySource === "saved" || (paySource === "auto" && sameName(payerName, me.firstName));
  return useSaved
    ? { source: "saved", methods: me.paymentMethods, canSwitch: true }
    : { source: "typed", methods: typedMethods, canSwitch: true };
}
