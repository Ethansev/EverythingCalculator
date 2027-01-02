import type { PaymentMethod } from "./paymentMethods";

/** Null for a method that is paid from inside its own app, with details to copy. */
export function paymentLink(
  method: PaymentMethod,
  bill: { amount: number; title: string }
): string | null {
  const amount = bill.amount.toFixed(2);
  switch (method.kind) {
    case "venmo": {
      const note = encodeURIComponent(`🧾 ${bill.title}`);
      return `https://venmo.com/${method.handle}?txn=pay&amount=${amount}&note=${note}`;
    }
    case "cashapp":
      return `https://cash.app/$${method.handle}/${amount}`;
    case "paypal":
      return `https://paypal.me/${method.handle}/${amount}`;
    case "zelle":
      return null;
  }
}
