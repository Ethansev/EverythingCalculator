"use client";

import { useState } from "react";
import { Check as CheckIcon, Send, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SharedCheck } from "@/utils/meal/checkLink";
import { formatCurrency } from "@/utils/meal/formatCurrency";
import { personShareMessage } from "@/utils/meal/personShare";
import { calculateSplit } from "@/utils/meal/splitCalculations";
import { CHECK_PATH } from "../check/redactCheckUrl";
import { useCheckLinkToken } from "./useCheckLinkToken";

export function ShareLinks({ check }: { check: SharedCheck }) {
  const token = useCheckLinkToken(check);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { title, data } = check;
  const { perPerson, grandTotal } = calculateSplit(data.items, data.charges, data.people);
  const payer = data.people.find((p) => p.id === data.paidBy) ?? null;

  const share = (key: string, text: string, query: string) => {
    if (token === null) return;
    const url = `${window.location.origin}${CHECK_PATH}?d=${token}${query}`;
    if (typeof navigator.share === "function") {
      void navigator.share({ text, url }).catch(() => undefined);
      return;
    }
    void navigator.clipboard.writeText(`${text} ${url}`).then(
      () => setCopiedKey(key),
      () => undefined
    );
  };

  return (
    <div>
      <ul className="divide-y divide-stone-200 border-y border-stone-200">
        {data.people.map((person, index) => {
          const amount = perPerson.find((b) => b.personId === person.id)?.total ?? 0;
          const isPayer = person.id === payer?.id;
          const text = personShareMessage({
            name: person.name,
            amount,
            title,
            date: data.date ?? null,
            payerName: payer?.name ?? null,
          });
          return (
            <li key={person.id} className="flex min-h-14 items-center gap-3 py-1.5">
              <span className="min-w-0 flex-1 truncate text-stone-900">
                {person.name}
                {isPayer && <span className="text-stone-500"> paid</span>}
              </span>
              <span className="font-semibold tabular-nums text-stone-900">
                {formatCurrency(amount)}
              </span>
              {isPayer ? (
                <span aria-hidden className="w-12" />
              ) : (
                <Button
                  aria-label={`Send ${person.name} their share`}
                  disabled={token === null}
                  className="h-11 w-12 bg-green-600 p-0 text-white hover:bg-green-500"
                  onClick={() => share(person.id, text, `&p=${index + 1}`)}
                >
                  {copiedKey === person.id ? (
                    <CheckIcon className="h-4 w-4" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              )}
            </li>
          );
        })}
        <li className="flex min-h-12 items-center gap-3 py-1.5 font-semibold text-stone-900">
          <span className="flex-1">Total</span>
          <span className="tabular-nums">{formatCurrency(grandTotal)}</span>
          <span aria-hidden className="w-12" />
        </li>
      </ul>
      <Button
        variant="outline"
        disabled={token === null}
        className="mt-4 h-11 w-full border-stone-300 bg-transparent text-stone-700 hover:bg-stone-100 hover:text-stone-900"
        onClick={() => share("all", title, "")}
      >
        {copiedKey === "all" ? (
          <CheckIcon className="mr-2 h-4 w-4" />
        ) : (
          <Share2 className="mr-2 h-4 w-4" />
        )}
        {copiedKey === "all" ? "Link copied" : "Share the whole check"}
      </Button>
      {token !== null && (
        <a
          href={`${CHECK_PATH}?d=${token}`}
          target="_blank"
          rel="noreferrer"
          className="mt-4 block text-center text-sm text-stone-600 underline underline-offset-4"
        >
          See the full check
        </a>
      )}
    </div>
  );
}
