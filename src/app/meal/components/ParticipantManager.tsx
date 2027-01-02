"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Person } from "@/types/meal";
import { friendsToOffer } from "@/utils/friends/friendNames";
import type { Friend } from "@/utils/friends/friendNames";

const PARTICIPANT_COLORS = [
  "#3B82F6",
  "#EF4444",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#14B8A6",
  "#F97316",
  "#6366F1",
  "#84CC16",
];

export function ParticipantManager({
  participants,
  savedFriends,
  onParticipantsChange,
}: {
  participants: Person[];
  savedFriends: Friend[];
  onParticipantsChange: (participants: Person[]) => void;
}) {
  const [name, setName] = useState("");
  const trimmed = name.trim();
  const offered = friendsToOffer(
    savedFriends,
    participants.map((participant) => participant.name)
  );

  const add = (personName: string) => {
    onParticipantsChange([
      ...participants,
      {
        id: `${Date.now()}-${participants.length}`,
        name: personName,
        color: PARTICIPANT_COLORS[participants.length % PARTICIPANT_COLORS.length],
      },
    ]);
  };

  const addParticipant = () => {
    if (trimmed === "") return;
    add(trimmed);
    setName("");
  };

  return (
    <div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          addParticipant();
        }}
      >
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-label="Name"
          placeholder="Name"
          autoFocus
          autoComplete="off"
          enterKeyHint="done"
          className="min-w-0 flex-1 rounded border border-stone-300 bg-white px-3 py-2 text-base text-stone-800"
        />
        <Button
          type="submit"
          disabled={trimmed === ""}
          className="h-auto bg-green-600 px-5 text-white hover:bg-green-500"
        >
          Add
        </Button>
      </form>

      {offered.length > 0 && (
        <ul aria-label="Your friends" className="mt-3 flex flex-wrap gap-2">
          {offered.map((friend) => (
            <li key={friend.name}>
              <button
                type="button"
                onClick={() => add(friend.name)}
                className="flex h-11 items-center gap-1 rounded-full border border-stone-300 px-4 text-base text-stone-800 hover:bg-stone-100"
              >
                <Plus aria-hidden className="h-4 w-4 text-stone-500" />
                {friend.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      {participants.length > 0 && (
        <ul className="mt-4 divide-y divide-stone-200 border-y border-stone-200">
          {participants.map((participant) => (
            <li key={participant.id} className="flex items-center gap-3 py-2">
              <span
                aria-hidden
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white"
                style={{ backgroundColor: participant.color }}
              >
                {participant.name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 truncate text-stone-900">{participant.name}</span>
              <button
                type="button"
                aria-label={`Remove ${participant.name}`}
                onClick={() =>
                  onParticipantsChange(participants.filter((p) => p.id !== participant.id))
                }
                className="flex h-11 w-11 items-center justify-center text-stone-400 hover:text-red-600"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
