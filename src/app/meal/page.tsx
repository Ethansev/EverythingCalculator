"use client";

import { useState, useSyncExternalStore } from "react";
import { CheckWizard } from "./CheckWizard";
import { clearDraft } from "./draftStorage";

const subscribe = () => () => undefined;

export default function MealExpensePage() {
  const onClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const [checkNumber, setCheckNumber] = useState(0);
  if (!onClient) return null;
  return (
    <CheckWizard
      key={checkNumber}
      onStartOver={() => {
        clearDraft();
        setCheckNumber((number) => number + 1);
      }}
    />
  );
}
