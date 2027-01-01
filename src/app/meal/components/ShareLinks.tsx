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
  const { perPerson } = calculateSplit(data.items, data.charges, data.people);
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
    <div className="mt-6 border-t border-stone-200 pt-6">
      <h3 className="text-base font-semibold text-stone-900">Send each person their share</h3>
      <p className="text-sm text-stone-500">
        Each link opens a page with what that person owes.
      </p>
      <ul className="mt-3 divide-y divide-stone-200 border-y border-stone-200">
        {data.people.map((person, index) => {
          if (person.id === payer?.id) return null;
          const amount = perPerson.find((b) => b.personId === person.id)?.total ?? 0;
          const text = personShareMessage({
            name: person.name,
            amount,
            title,
            date: data.date ?? null,
            payerName: payer?.name ?? null,
          });
          return (
            <li key={person.id} className="flex items-center gap-3 py-2">
              <span className="min-w-0 flex-1 truncate text-stone-900">{person.name}</span>
              <span className="font-semibold tabular-nums text-stone-900">
                {formatCurrency(amount)}
              </span>
              <Button
                aria-label={`Send ${person.name} their share`}
                disabled={token === null}
                className="h-11 bg-green-600 px-4 text-white hover:bg-green-500"
                onClick={() => share(person.id, text, `&p=${index + 1}`)}
              >
                {copiedKey === person.id ? (
                  <CheckIcon className="h-4 w-4" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </li>
          );
        })}
      </ul>
      <Button
        variant="outline"
        disabled={token === null}
        className="mt-3 h-11 w-full border-stone-300 bg-transparent text-stone-700 hover:bg-stone-100 hover:text-stone-900"
        onClick={() => share("all", title, "")}
      >
        {copiedKey === "all" ? (
          <CheckIcon className="mr-2 h-4 w-4" />
        ) : (
          <Share2 className="mr-2 h-4 w-4" />
        )}
        {copiedKey === "all" ? "Link copied" : "Share the whole check"}
      </Button>
    </div>
  );
}
