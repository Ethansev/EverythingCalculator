"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isRecord } from "@/utils/meal/receiptScan";
import { formatNameList } from "@/utils/meal/personShare";

type Outcome = { sent: string[]; failed: string[]; optedOut: string[]; alreadySent: string[] };

type Phase =
  | { step: "idle" }
  | { step: "armed" }
  | { step: "sending" }
  | { step: "done"; outcome: Outcome }
  | { step: "error" };

const names = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((name): name is string => typeof name === "string") : [];

function parseOutcome(body: unknown): Outcome | null {
  if (!isRecord(body) || !Array.isArray(body.results)) return null;
  const results: unknown[] = body.results;
  const withStatus = (status: string) =>
    names(results.map((result) => (isRecord(result) && result.status === status ? result.name : null)));
  return {
    sent: withStatus("sent"),
    failed: withStatus("failed"),
    optedOut: withStatus("optedOut"),
    alreadySent: names(body.alreadySent),
  };
}

function outcomeLines({ sent, failed, optedOut, alreadySent }: Outcome): string[] {
  return [
    sent.length > 0 ? `Texted ${formatNameList(sent)}.` : null,
    alreadySent.length > 0 ? `${formatNameList(alreadySent)} already got this amount.` : null,
    optedOut.length > 0 ? `${formatNameList(optedOut)} stopped texts, so nothing was sent.` : null,
    failed.length > 0 ? `Couldn't text ${formatNameList(failed)}. Try again.` : null,
  ].filter((line) => line !== null);
}

export function TextFriends({ checkId, friendNames }: { checkId: string; friendNames: string[] }) {
  const [phase, setPhase] = useState<Phase>({ step: "idle" });
  const who = formatNameList(friendNames);

  const send = () => {
    setPhase({ step: "sending" });
    void fetch(`/api/checks/${checkId}/texts`, { method: "POST" })
      .then((response) => (response.ok ? response.json() : null))
      .then(parseOutcome)
      .then(
        (outcome) => setPhase(outcome === null ? { step: "error" } : { step: "done", outcome }),
        () => setPhase({ step: "error" })
      );
  };

  const lines =
    phase.step === "done"
      ? outcomeLines(phase.outcome)
      : phase.step === "error"
        ? ["The texts didn't go out. Try again."]
        : [];

  return (
    <div className="mt-3">
      <Button
        variant="outline"
        disabled={phase.step === "sending"}
        className="h-12 w-full border-stone-300 bg-transparent text-base text-stone-900 hover:bg-stone-100"
        onClick={() => (phase.step === "armed" ? send() : setPhase({ step: "armed" }))}
      >
        <MessageSquare className="mr-2 h-4 w-4" />
        {phase.step === "armed"
          ? `Tap again to text ${who}`
          : phase.step === "sending"
            ? "Sending…"
            : `Text ${who} their share`}
      </Button>
      {lines.length > 0 && (
        <div role="status" className="mt-2 space-y-1 text-sm text-stone-600">
          {lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}
    </div>
  );
}
