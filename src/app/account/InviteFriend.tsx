"use client";

import { useCopyFeedback } from "../meal/components/useCopyFeedback";

const INVITE_TEXT = "Link your account with mine on Everything Calculator, so splitting a check is quicker.";

export function InviteFriend({ name, token }: { name: string; token: string }) {
  const { copied, copy } = useCopyFeedback();
  const send = () => {
    const url = `${window.location.origin}/invite/${token}`;
    if (typeof navigator.share === "function") {
      void navigator.share({ text: INVITE_TEXT, url }).catch(() => undefined);
      return;
    }
    copy(`${INVITE_TEXT} ${url}`);
  };
  return (
    <button
      type="button"
      onClick={send}
      aria-label={`Invite ${name} to link accounts`}
      className="h-11 px-2 text-sm text-stone-900 underline underline-offset-4 hover:text-stone-600"
    >
      {copied ? "Copied" : "Invite"}
    </button>
  );
}
