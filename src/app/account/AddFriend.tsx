"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { addFriendAction } from "./actions";

export function AddFriend() {
  const [state, action, pending] = useActionState(addFriendAction, null);
  return (
    <form action={action} className="mt-4">
      <div className="flex gap-2">
        <input
          key={state === null ? "saved" : "error"}
          name="name"
          aria-label="Friend's name"
          placeholder="Name"
          required
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded border border-stone-300 bg-white px-3 text-base text-stone-800"
        />
        <Button
          type="submit"
          disabled={pending}
          className="h-11 bg-green-600 px-5 text-base text-white hover:bg-green-500"
        >
          Add
        </Button>
      </div>
      {state !== null && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
