"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { PAYMENT_KINDS, isPaymentKind } from "@/utils/payments/paymentMethods";
import type { PaymentKind } from "@/utils/payments/paymentMethods";
import { addPaymentMethodAction } from "./actions";

const fieldClass =
  "h-11 min-w-0 appearance-none rounded border border-stone-300 bg-white px-3 text-base text-stone-800";

export function AddPaymentMethod() {
  const [state, action, pending] = useActionState(addPaymentMethodAction, null);
  const [kind, setKind] = useState<PaymentKind>("venmo");

  return (
    <form action={action} className="mt-4">
      <div className="flex gap-2">
        <select
          name="kind"
          aria-label="Payment app"
          value={kind}
          onChange={(e) => isPaymentKind(e.target.value) && setKind(e.target.value)}
          className={`${fieldClass} w-28 shrink-0`}
        >
          {Object.entries(PAYMENT_KINDS).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input
          key={state === null ? "saved" : "error"}
          name="handle"
          aria-label={`${PAYMENT_KINDS[kind].label} details`}
          placeholder={PAYMENT_KINDS[kind].placeholder}
          required
          autoCapitalize="none"
          autoCorrect="off"
          className={`${fieldClass} flex-1`}
        />
      </div>
      {state !== null && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <Button
        type="submit"
        disabled={pending}
        className="mt-3 h-11 w-full bg-green-600 text-base text-white hover:bg-green-500"
      >
        Save payment method
      </Button>
    </form>
  );
}
