"use client";

import { useState } from "react";
import { Check as CheckIcon, MessageSquare, Send, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { smsLink } from "@/utils/friends/phone";
import type { SharedCheck } from "@/utils/meal/checkWire";
import { formatCurrency } from "@/utils/meal/formatCurrency";
import { groupShareMessage, personShareMessage } from "@/utils/meal/personShare";
import { calculateSplit } from "@/utils/meal/splitCalculations";
import type { SaveCheck } from "../checkSaver";
import { TextFriends } from "./TextFriends";
import { useCheckLinks } from "./useCheckLinks";

export function ShareLinks({
  check,
  saveCheck,
  phones,
  textNames,
}: {
  check: SharedCheck;
  saveCheck: SaveCheck;
  phones: Record<string, string>;
  /** Friends a texting service would reach; empty when this account cannot send texts. */
  textNames: string[];
}) {
  const links = useCheckLinks(check, saveCheck);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { title, data } = check;
  const { perPerson, grandTotal } = calculateSplit(data.items, data.charges, data.people);
  const payer = data.people.find((p) => p.id === data.paidBy) ?? null;

  const share = (key: string, text: string, path: string) => {
    const url = `${window.location.origin}${path}`;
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
            note: data.note ?? null,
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
              ) : links !== null && phones[person.id] !== undefined ? (
                <a
                  href={smsLink(
                    phones[person.id],
                    `${text} ${window.location.origin}${links.person(String(index + 1))}`
                  )}
                  aria-label={`Text ${person.name} their share`}
                  className="flex h-11 w-12 items-center justify-center rounded-md bg-green-600 text-white hover:bg-green-500"
                >
                  <MessageSquare className="h-4 w-4" />
                </a>
              ) : (
                <Button
                  aria-label={`Send ${person.name} their share`}
                  disabled={links === null}
                  variant="outline"
                  className="h-11 w-12 border-stone-300 bg-transparent p-0 text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                  onClick={() => links && share(person.id, text, links.person(String(index + 1)))}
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
        disabled={links === null}
        className="mt-4 h-12 w-full bg-green-600 text-base text-white hover:bg-green-500"
        onClick={() =>
          links &&
          share(
            "all",
            groupShareMessage({
              title,
              date: data.date ?? null,
              payerName: payer?.name ?? null,
              note: data.note ?? null,
            }),
            links.group
          )
        }
      >
        {copiedKey === "all" ? (
          <CheckIcon className="mr-2 h-4 w-4" />
        ) : (
          <Share2 className="mr-2 h-4 w-4" />
        )}
        {copiedKey === "all" ? "Link copied" : "Send one link to everyone"}
      </Button>
      {links !== null && links.savedId !== null && textNames.length > 0 && (
        <TextFriends key={textNames.join("|")} checkId={links.savedId} friendNames={textNames} />
      )}
      {links !== null && (
        <a
          href={links.full}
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
