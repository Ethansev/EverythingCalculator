"use client";

import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/utils/meal/formatCurrency";
import { paymentLink } from "@/utils/payments/paymentLink";
import { PAYMENT_KINDS } from "@/utils/payments/paymentMethods";
import type { PaymentKind, PaymentMethod } from "@/utils/payments/paymentMethods";
import { useCopyFeedback } from "./useCopyFeedback";

const BRAND: Record<PaymentKind, string> = {
  venmo: "bg-[#008CFF] hover:bg-[#0074D4]",
  cashapp: "bg-[#00A63E] hover:bg-[#008F35]",
  paypal: "bg-[#003087] hover:bg-[#00256B]",
  zelle: "bg-[#6D1ED4] hover:bg-[#5A18B0]",
};

const buttonClass = "h-12 w-full text-base text-white";

function CopyDetailsButton({ method }: { method: PaymentMethod }) {
  const { copied, copy } = useCopyFeedback();
  const { label } = PAYMENT_KINDS[method.kind];
  return (
    <Button
      type="button"
      aria-live="polite"
      onClick={() => copy(method.handle)}
      className={`${buttonClass} ${BRAND[method.kind]}`}
    >
      {copied ? `Copied for ${label}` : `${label} to ${method.handle}`}
    </Button>
  );
}

export function PayButtons({
  methods,
  amount,
  title,
}: {
  methods: PaymentMethod[];
  amount: number;
  title: string;
}) {
  if (methods.length === 0) return null;
  return (
    <div className="mt-6 space-y-2">
      {methods.map((method) => {
        const href = paymentLink(method, { amount, title });
        const key = `${method.kind} ${method.handle}`;
        if (href === null) return <CopyDetailsButton key={key} method={method} />;
        return (
          <Button key={key} asChild className={`${buttonClass} ${BRAND[method.kind]}`}>
            <a href={href} target="_blank" rel="noreferrer">
              Pay {formatCurrency(amount)} on {PAYMENT_KINDS[method.kind].label}
            </a>
          </Button>
        );
      })}
    </div>
  );
}
