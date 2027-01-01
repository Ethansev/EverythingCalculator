import type { Person } from "@/types/meal";

const labelClass = "block text-xs text-stone-500 mb-1";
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
    <div className="space-y-3">
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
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
        <span className={labelClass}>Paid by</span>
        <div className="flex flex-wrap gap-2">
          {participants.map((person) => {
            const selected = paidBy === person.id;
            return (
              <button
                key={person.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onPaidByChange(selected ? null : person.id)}
                className={`rounded-full border px-3 py-2 text-sm font-medium transition-all ${
                  selected
                    ? "border-transparent text-white"
                    : "border-stone-300 bg-white text-stone-600"
                }`}
                style={selected ? { backgroundColor: person.color } : undefined}
              >
                {person.name}
              </button>
            );
          })}
        </div>
      </div>
      {payerName !== null && (
        <div>
          <label htmlFor="check-venmo" className={labelClass}>
            {payerName}&apos;s Venmo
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
      )}
    </div>
  );
}
