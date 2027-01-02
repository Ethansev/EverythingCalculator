"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCheckDate } from "@/utils/meal/checkDate";
import { formatCurrency } from "@/utils/meal/formatCurrency";
import type { PersonView } from "@/utils/meal/personShare";
import { venmoPayLink } from "@/utils/meal/venmoLink";
import { useCopyFeedback } from "./useCopyFeedback";

export function PersonReceipt({
  title,
  date,
  view,
  venmoHandle,
  fullCheckHref,
}: {
  title: string;
  date: string | null;
  view: PersonView;
  venmoHandle: string | null;
  fullCheckHref: string;
}) {
  const { copied, copy } = useCopyFeedback();
  const [openLineId, setOpenLineId] = useState<string | null>(null);
  const { person, breakdown, lines } = view;
  const amount = view.role === "payer" ? view.owedByOthers : breakdown.total;
  const headline =
    view.role === "payer"
      ? `${person.name}, you're owed`
      : view.payer === null
        ? `${person.name}, you owe`
        : `${person.name}, you owe ${view.payer.name}`;
  const pay = venmoPayLink({ handle: venmoHandle, amount: breakdown.total, title });
  const charges = breakdown.chargeShares.filter((c) => c.amount !== 0);

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <div className="receipt-paper px-6 py-8">
        <h1 className="text-lg font-semibold text-stone-900">{title}</h1>
        {date !== null && (
          <p className="text-sm text-stone-500">{formatCheckDate(date)}</p>
        )}

        <div className="mt-8">
          <p className="text-base text-stone-600">{headline}</p>
          <button
            type="button"
            onClick={() => copy(amount.toFixed(2))}
            className={`mt-1 block rounded text-6xl font-semibold tabular-nums tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-stone-900 ${
              copied ? "text-green-700" : "text-stone-900"
            }`}
          >
            {formatCurrency(amount)}
          </button>
          <p
            aria-live="polite"
            className={`mt-2 text-sm ${copied ? "text-green-700" : "text-stone-500"}`}
          >
            {copied ? "Copied" : "Tap the amount to copy"}
          </p>
        </div>

        <ul className="mt-8 divide-y divide-stone-200 border-y border-stone-200">
          {lines.map((line) => {
            const isOpen = openLineId === line.itemId;
            const row = (
              <>
                <span className="text-stone-900">
                  {line.name}
                  {line.split.length > 1 && (
                    <ChevronDown
                      aria-hidden
                      className={`ml-1.5 inline h-4 w-4 text-stone-400 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </span>
                <span className="tabular-nums text-stone-900">
                  {formatCurrency(line.amount)}
                </span>
              </>
            );
            const rowClass = "flex w-full items-baseline justify-between gap-4 py-2.5 text-left";
            return (
              <li key={line.itemId}>
                {line.split.length > 1 ? (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenLineId(isOpen ? null : line.itemId)}
                    className={rowClass}
                  >
                    {row}
                  </button>
                ) : (
                  <div className={rowClass}>{row}</div>
                )}
                {isOpen && (
                  <ul className="pb-3 text-sm text-stone-500">
                    {line.split.map((share) => (
                      <li key={share.name} className="flex justify-between gap-4 py-0.5">
                        <span>
                          {share.isSelf ? "You" : share.name}
                          {share.units !== null && ` ×${share.units}`}
                        </span>
                        <span className="tabular-nums">{formatCurrency(share.amount)}</span>
                      </li>
                    ))}
                    <li className="flex justify-between gap-4 py-0.5 text-stone-700">
                      <span>Total</span>
                      <span className="tabular-nums">{formatCurrency(line.price)}</span>
                    </li>
                  </ul>
                )}
              </li>
            );
          })}
          {charges.map((charge) => (
            <li
              key={charge.chargeId}
              className="flex items-baseline justify-between gap-4 py-2.5 text-stone-500"
            >
              <span>{charge.label}</span>
              <span className="tabular-nums">{formatCurrency(charge.amount)}</span>
            </li>
          ))}
          {view.role === "payer" && (
            <li className="flex items-baseline justify-between gap-4 py-2.5 font-semibold text-stone-900">
              <span>Your share</span>
              <span className="tabular-nums">{formatCurrency(breakdown.total)}</span>
            </li>
          )}
        </ul>

        {view.role === "owes" && pay !== null && (
          <Button
            asChild
            className="mt-6 h-12 w-full bg-[#008CFF] text-base text-white hover:bg-[#0074D4]"
          >
            <a href={pay} target="_blank" rel="noreferrer">
              Pay {formatCurrency(breakdown.total)} on Venmo
            </a>
          </Button>
        )}

        <Link
          href={fullCheckHref}
          className="mt-6 block text-center text-sm text-stone-600 underline underline-offset-4"
        >
          See the full check
        </Link>
      </div>
    </main>
  );
}
