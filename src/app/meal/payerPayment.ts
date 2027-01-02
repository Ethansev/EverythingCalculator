import { linkedFriendMethods } from "@/utils/friends/friendLink";
import { normalizePaymentMethod } from "@/utils/payments/paymentMethods";
import type { PaymentMethod } from "@/utils/payments/paymentMethods";
import type { Me } from "../account/useMe";

/** auto: saved methods when the payer has the account's first name or is a linked friend. */
export type PaySource = "auto" | "saved" | "typed";

export type PaymentChoice = { key: string; method: PaymentMethod; included: boolean };

export type PayerPayment = {
  source: "saved" | "typed";
  methods: PaymentMethod[];
  choices: PaymentChoice[];
  canSwitch: boolean;
  /** Whose saved methods are on offer: the account's, or a linked friend's when that friend paid. */
  savedBelongsTo: "me" | "payer";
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
  if (payerName === null) {
    return { source: "typed", methods: [], choices: [], canSwitch: false, savedBelongsTo: "me" };
  }
  const typed = normalizePaymentMethod("venmo", typedVenmo);
  const typedMethods = typed === null ? [] : [typed];
  const mine = me?.paymentMethods ?? [];
  const theirs = me === null ? [] : linkedFriendMethods(payerName, me.friends);
  const payerIsMe = me !== null && mine.length > 0 && sameName(payerName, me.firstName);
  const savedBelongsTo = !payerIsMe && theirs.length > 0 ? "payer" : "me";
  const saved = savedBelongsTo === "payer" ? theirs : mine;
  if (saved.length === 0) {
    return { source: "typed", methods: typedMethods, choices: [], canSwitch: false, savedBelongsTo };
  }
  const useSaved =
    paySource === "saved" || (paySource === "auto" && (payerIsMe || savedBelongsTo === "payer"));
  if (!useSaved) {
    return { source: "typed", methods: typedMethods, choices: [], canSwitch: true, savedBelongsTo };
  }
  const choices = saved.map((method) => {
    const key = paymentMethodKey(method);
    return { key, method, included: !leftOff.includes(key) };
  });
  return {
    source: "saved",
    methods: choices.filter((choice) => choice.included).map((choice) => choice.method),
    choices,
    canSwitch: true,
    savedBelongsTo,
  };
}
