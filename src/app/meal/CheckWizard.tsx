"use client";

import { useEffect, useMemo, useState } from "react";
import { textableNames } from "@/utils/friends/friendLink";
import type { LinkableFriend } from "@/utils/friends/friendLink";
import { phonesByPerson } from "@/utils/friends/friendNames";
import { useMe } from "../account/useMe";
import { Button } from "@/components/ui/button";
import { CheckDetailsFields } from "./components/CheckDetailsFields";
import { DragDropSplitter } from "./components/DragDropSplitter";
import { ExpenseItemsList } from "./components/ExpenseItemsList";
import { ImageUpload } from "./components/ImageUpload";
import { ParticipantManager } from "./components/ParticipantManager";
import { ReceiptSurface } from "./components/ReceiptSurface";
import { ShareLinks } from "./components/ShareLinks";
import { StartOverButton } from "./components/StartOverButton";
import { StepHeader } from "./components/StepHeader";
import { checkApi } from "./checkApi";
import { createCheckSaver } from "./checkSaver";
import { loadDraft, saveDraft } from "./draftStorage";
import type { DraftSnapshot, DraftStart } from "./draftStorage";
import { useCheckDraft } from "./useCheckDraft";
import { useReceiptPhotos } from "./useReceiptPhotos";

type MealFlowStep = "upload" | "participants" | "items" | "split" | "summary";

const STEPS: { id: MealFlowStep; title: string }[] = [
  { id: "upload", title: "Receipt" },
  { id: "participants", title: "People" },
  { id: "items", title: "Items" },
  { id: "split", title: "Split" },
  { id: "summary", title: "Send" },
];
const STEP_TITLES = STEPS.map((step) => step.title);

const NO_FRIENDS: LinkableFriend[] = [];

const SAVED_METHODS_PROMPT = {
  loading: null,
  signedOut: "Sign in to use saved payment methods",
  signedIn: "Save payment methods to your account",
};

/** Mount on the client only: its first render reads the stored draft. */
export function CheckWizard({ onStartOver }: { onStartOver: () => void }) {
  const [restored] = useState(loadDraft);
  const account = useMe();
  const friends = account.status === "signedIn" ? account.me.friends : NO_FRIENDS;
  const draft = useCheckDraft(account.status === "signedIn" ? account.me : null, restored);
  const [stepIndex, setStepIndex] = useState(restored?.step ?? 0);
  const [maxStepReached, setMaxStepReached] = useState(restored?.furthestStep ?? 0);
  const receipts = useReceiptPhotos({
    initial: (restored?.scans ?? []).map(({ id, scan }) => ({
      id,
      imageUrl: null,
      progress: { status: "read", scan },
    })),
    onRead: draft.addScan,
    onRemoved: draft.removeScan,
  });
  const [start, setStart] = useState<DraftStart>(restored?.start ?? "undecided");
  const [saved, setSaved] = useState(restored?.saved ?? null);
  const [saveCheck] = useState(() =>
    createCheckSaver(checkApi, { saved: restored?.saved ?? null, onCreated: setSaved })
  );

  const { participants, items, charges, scans, title, date, paidBy, note, venmoHandle, paySource, leftOff } = draft;
  const snapshot = useMemo<DraftSnapshot>(
    () => ({
      people: participants,
      items,
      charges,
      scans,
      title,
      date,
      paidBy,
      note,
      venmoHandle,
      paySource,
      leftOff,
      step: stepIndex,
      furthestStep: maxStepReached,
      start,
      saved,
    }),
    [participants, items, charges, scans, title, date, paidBy, note, venmoHandle, paySource, leftOff, stepIndex, maxStepReached, start, saved]
  );
  useEffect(() => saveDraft(snapshot), [snapshot]);
  const phones = useMemo(() => phonesByPerson(participants, friends), [participants, friends]);
  const canText = account.status === "signedIn" && account.me.texting === "ready";
  const textNames = useMemo(
    () => (canText ? textableNames(participants, paidBy, friends) : []),
    [canText, participants, paidBy, friends]
  );
  const hasContent = participants.length > 0 || items.length > 0 || receipts.photos.length > 0;
  const currentStep = STEPS[stepIndex].id;

  const goToStep = (index: number) => {
    if (index < 0 || index >= STEPS.length) return;
    setStepIndex(index);
    setMaxStepReached((prev) => Math.max(prev, index));
  };

  const canProceed = (() => {
    switch (currentStep) {
      case "upload":
        return receipts.photos.length > 0 || start === "scratch";
      case "participants":
        return draft.participants.length >= 2;
      case "items":
        return draft.items.length > 0;
      case "split":
        return draft.items.every((item) => item.assignedTo.length > 0);
      case "summary":
        return true;
    }
  })();

  const canGoTo = (index: number) =>
    index <= stepIndex || (index <= maxStepReached && canProceed);

  const handleStartFromScratch = () => {
    setStart("scratch");
    goToStep(1);
  };

  const stepContent = (
    <>
      {currentStep === "upload" && (
        <ImageUpload
          photos={receipts.photos}
          onAddPhotos={receipts.addPhotos}
          onRemovePhoto={receipts.removePhoto}
          onStartFromScratch={handleStartFromScratch}
        />
      )}

      {currentStep === "participants" && (
        <ParticipantManager
          participants={draft.participants}
          savedFriends={friends}
          onParticipantsChange={draft.changeParticipants}
        />
      )}

      {currentStep === "items" && (
        <ExpenseItemsList
          items={draft.items}
          onItemsChange={draft.setItems}
          charges={draft.charges}
          onChargesChange={draft.setCharges}
          scannedTotal={draft.scannedTotal}
          participants={draft.participants}
        />
      )}

      {currentStep === "split" && (
        <DragDropSplitter
          items={draft.items}
          participants={draft.participants}
          charges={draft.charges}
          onItemsChange={draft.setItems}
        />
      )}

      {currentStep === "summary" && (
        <div className="space-y-6">
          <CheckDetailsFields
            title={draft.title}
            onTitleChange={draft.setTitle}
            date={draft.date}
            onDateChange={draft.setDate}
            note={draft.note}
            onNoteChange={draft.setNote}
            participants={draft.participants}
            paidBy={draft.paidBy}
            onPaidByChange={draft.setPaidBy}
            venmoHandle={draft.venmoHandle}
            onVenmoHandleChange={draft.setVenmoHandle}
            payment={draft.payment}
            onPaySourceChange={draft.setPaySource}
            onTogglePaymentMethod={draft.togglePaymentMethod}
            savedMethodsPrompt={SAVED_METHODS_PROMPT[account.status]}
          />
          <ShareLinks check={draft.sharedCheck} saveCheck={saveCheck} phones={phones} textNames={textNames} />
        </div>
      )}
    </>
  );

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;
  const showNext = !isLast && (!isFirst || canProceed);

  return (
    <main className="mx-auto max-w-2xl px-4 pt-14 pb-3">
      <StepHeader
        titles={STEP_TITLES}
        currentIndex={stepIndex}
        canGoTo={canGoTo}
        onGoTo={goToStep}
      />

      {currentStep === "split" ? stepContent : <ReceiptSurface>{stepContent}</ReceiptSurface>}

      {(!isFirst || showNext) && (
        <div className="mt-6 flex items-center justify-between">
          {isFirst ? (
            <span />
          ) : (
            <Button
              variant="outline"
              onClick={() => goToStep(stepIndex - 1)}
              className="h-11 border-stone-700 bg-transparent px-5 text-stone-300 hover:bg-white/10 hover:text-white"
            >
              Back
            </Button>
          )}
          {showNext && (
            <Button
              onClick={() => goToStep(stepIndex + 1)}
              disabled={!canProceed}
              className="h-11 bg-green-600 px-6 text-white hover:bg-green-500"
            >
              Next
            </Button>
          )}
        </div>
      )}
      {hasContent && <StartOverButton onConfirm={onStartOver} />}
    </main>
  );
}
