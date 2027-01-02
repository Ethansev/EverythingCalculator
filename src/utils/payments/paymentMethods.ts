import { isRecord } from "@/utils/meal/receiptScan";

export type PaymentKind = "venmo" | "cashapp" | "paypal" | "zelle";

export type PaymentMethod = { kind: PaymentKind; handle: string };

export const MAX_PAYMENT_METHODS = 6;

type KindRules = {
  label: string;
  placeholder: string;
  clean: (typed: string) => string;
  valid: RegExp;
};

export const PAYMENT_KINDS: Record<PaymentKind, KindRules> = {
  venmo: {
    label: "Venmo",
    placeholder: "@handle",
    clean: (typed) => typed.replace(/^@/, ""),
    valid: /^[A-Za-z0-9_-]{1,60}$/,
  },
  cashapp: {
    label: "Cash App",
    placeholder: "$cashtag",
    clean: (typed) => typed.replace(/^\$/, ""),
    valid: /^[A-Za-z][A-Za-z0-9_]{0,19}$/,
  },
  paypal: {
    label: "PayPal",
    placeholder: "paypal.me name",
    clean: (typed) => typed.replace(/^(https?:\/\/)?(www\.)?paypal\.me\//i, ""),
    valid: /^[A-Za-z0-9]{1,20}$/,
  },
  zelle: {
    label: "Zelle",
    placeholder: "Phone or email",
    clean: (typed) => typed,
    valid: /^[A-Za-z0-9@.+_() -]{3,80}$/,
  },
};

export const isPaymentKind = (value: unknown): value is PaymentKind =>
  typeof value === "string" && Object.hasOwn(PAYMENT_KINDS, value);

export function normalizePaymentMethod(kind: unknown, typed: unknown): PaymentMethod | null {
  if (!isPaymentKind(kind) || typeof typed !== "string") return null;
  const rules = PAYMENT_KINDS[kind];
  const handle = rules.clean(typed.trim());
  return rules.valid.test(handle) ? { kind, handle } : null;
}

export function parsePaymentMethods(value: unknown): PaymentMethod[] | null {
  if (!Array.isArray(value) || value.length > MAX_PAYMENT_METHODS) return null;
  const methods: PaymentMethod[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    const method = normalizePaymentMethod(entry.kind, entry.handle);
    if (method === null || method.handle !== entry.handle) return null;
    methods.push(method);
  }
  return methods;
}
