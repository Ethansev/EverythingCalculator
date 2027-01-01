import type { Person } from "@/types/meal";

const labelClass =
  "block text-xs text-stone-500 mb-1";
const inputClass =
  "w-full border border-stone-300 bg-white text-stone-800 rounded px-3 py-2 text-base";

export function CheckDetailsFields({
  title,
  onTitleChange,
  date,
  onDateChange,
  participants,
  paidBy,
  onPaidByChange,
  venmoHandle,
  onVenmoHandleChange,
}: {
  title: string;
  onTitleChange: (title: string) => void;
  date: string | null;
  onDateChange: (date: string | null) => void;
  participants: Person[];
  paidBy: string | null;
  onPaidByChange: (personId: string | null) => void;
  venmoHandle: string;
  onVenmoHandleChange: (handle: string) => void;
}) {
  const payerName = participants.find((p) => p.id === paidBy)?.name ?? null;
  return (
    <div className="space-y-3 mb-4">
      <div className="flex gap-3">
        <div className="flex-1 min-w-0">
          <label htmlFor="check-title" className={labelClass}>
            Restaurant
          </label>
          <input
            id="check-title"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className={inputClass}
            placeholder="Dinner"
          />
        </div>
        <div>
          <label htmlFor="check-date" className={labelClass}>
            Date
          </label>
          <input
            id="check-date"
            type="date"
            value={date ?? ""}
            onChange={(e) => onDateChange(e.target.value === "" ? null : e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <span className={labelClass}>Who paid the bill?</span>
        <div className="flex flex-wrap gap-2">
          {participants.map((person) => {
            const selected = paidBy === person.id;
            return (
              <button
                key={person.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onPaidByChange(selected ? null : person.id)}
                className={`px-3 py-2 rounded-full text-sm font-medium border transition-all ${
                  selected
                    ? "text-white border-transparent"
                    : "text-stone-600 border-stone-300 bg-white"
                }`}
                style={selected ? { backgroundColor: person.color } : undefined}
              >
                {person.name}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <label htmlFor="check-venmo" className={labelClass}>
          {payerName === null ? "Payer's Venmo" : `${payerName}'s Venmo`} (optional)
        </label>
        <input
          id="check-venmo"
          type="text"
          value={venmoHandle}
          onChange={(e) => onVenmoHandleChange(e.target.value)}
          className={inputClass}
          placeholder="@handle"
          autoCapitalize="none"
          autoCorrect="off"
        />
      </div>
    </div>
  );
}
