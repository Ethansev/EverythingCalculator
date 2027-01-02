"use client";

import { useState } from "react";
import { useMe } from "../account/useMe";
import { Button } from "@/components/ui/button";
import { CheckDetailsFields } from "./components/CheckDetailsFields";
import { DragDropSplitter } from "./components/DragDropSplitter";
import { ExpenseItemsList } from "./components/ExpenseItemsList";
import { ImageUpload } from "./components/ImageUpload";
import { ParticipantManager } from "./components/ParticipantManager";
import { ReceiptSurface } from "./components/ReceiptSurface";
import { ShareLinks } from "./components/ShareLinks";
import { StepHeader } from "./components/StepHeader";
import { checkApi } from "./checkApi";
import { createCheckSaver } from "./checkSaver";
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

export default function MealExpensePage() {
  const account = useMe();
  const draft = useCheckDraft(account.status === "signedIn" ? account.me : null);
  const [stepIndex, setStepIndex] = useState(0);
  const [maxStepReached, setMaxStepReached] = useState(0);
  const receipts = useReceiptPhotos({ onRead: draft.addScan, onRemoved: draft.removeScan });
  const [startedFromScratch, setStartedFromScratch] = useState(false);
  const [saveCheck] = useState(() => createCheckSaver(checkApi));
  const currentStep = STEPS[stepIndex].id;

  const goToStep = (index: number) => {
    if (index < 0 || index >= STEPS.length) return;
    setStepIndex(index);
    setMaxStepReached((prev) => Math.max(prev, index));
  };

  const canProceed = (() => {
    switch (currentStep) {
      case "upload":
        return receipts.photos.length > 0 || startedFromScratch;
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
    setStartedFromScratch(true);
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
            participants={draft.participants}
            paidBy={draft.paidBy}
            onPaidByChange={draft.setPaidBy}
            venmoHandle={draft.venmoHandle}
            onVenmoHandleChange={draft.setVenmoHandle}
            payment={draft.payment}
            onPaySourceChange={draft.setPaySource}
          />
          <ShareLinks check={draft.sharedCheck} saveCheck={saveCheck} />
        </div>
      )}
    </>
  );

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;
  const showNext = !isLast && (!isFirst || canProceed);

  return (
    <main className="mx-auto max-w-2xl px-4 py-3">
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
    </main>
  );
}
