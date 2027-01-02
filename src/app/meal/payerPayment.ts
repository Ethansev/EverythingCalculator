import { normalizePaymentMethod } from "@/utils/payments/paymentMethods";
import type { PaymentMethod } from "@/utils/payments/paymentMethods";
import type { Me } from "../account/useMe";

/** auto: the account's methods when the payer has the account's first name. */
export type PaySource = "auto" | "saved" | "typed";

export type PaymentChoice = { key: string; method: PaymentMethod; included: boolean };

export type PayerPayment = {
  source: "saved" | "typed";
  methods: PaymentMethod[];
  choices: PaymentChoice[];
  canSwitch: boolean;
};

export const paymentMethodKey = ({ kind, handle }: PaymentMethod): string => `${kind}:${handle}`;

const sameName = (a: string, b: string | null) =>
  b !== null && a.trim().toLowerCase() === b.trim().toLowerCase();

export function payerPayment(input: {
  payerName: string | null;
  typedVenmo: string;
  paySource: PaySource;
  leftOff: string[];
  me: Me | null;
}): PayerPayment {
  const { payerName, typedVenmo, paySource, leftOff, me } = input;
  if (payerName === null) return { source: "typed", methods: [], choices: [], canSwitch: false };
  const typed = normalizePaymentMethod("venmo", typedVenmo);
  const typedMethods = typed === null ? [] : [typed];
  if (me === null || me.paymentMethods.length === 0) {
    return { source: "typed", methods: typedMethods, choices: [], canSwitch: false };
  }
  const useSaved =
    paySource === "saved" || (paySource === "auto" && sameName(payerName, me.firstName));
  if (!useSaved) return { source: "typed", methods: typedMethods, choices: [], canSwitch: true };
  const choices = me.paymentMethods.map((method) => {
    const key = paymentMethodKey(method);
    return { key, method, included: !leftOff.includes(key) };
  });
  return {
    source: "saved",
    methods: choices.filter((choice) => choice.included).map((choice) => choice.method),
    choices,
    canSwitch: true,
  };
}
