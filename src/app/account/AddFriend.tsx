"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { addFriendAction } from "./actions";

const fieldClass = "h-11 min-w-0 rounded border border-stone-300 bg-white px-3 text-base text-stone-800";

export function AddFriend() {
  const [state, action, pending] = useActionState(addFriendAction, null);
  return (
    <form action={action} key={state === null ? "saved" : "error"} className="mt-4">
      <div className="flex gap-2">
        <input
          name="name"
          aria-label="Friend's name"
          placeholder="Name"
          required
          autoComplete="off"
          className={`${fieldClass} w-2/5`}
        />
        <input
          name="phone"
          type="tel"
          aria-label="Friend's phone number"
          placeholder="Phone (optional)"
          autoComplete="off"
          className={`${fieldClass} flex-1`}
        />
      </div>
      <Button
        type="submit"
        disabled={pending}
        className="mt-3 h-11 w-full bg-green-600 text-base text-white hover:bg-green-500"
      >
        Save friend
      </Button>
      {state !== null && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
