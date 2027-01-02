import Link from "next/link";
import type { Person } from "@/types/meal";
import { MAX_NOTE_LENGTH } from "@/utils/meal/checkData";
import { PAYMENT_KINDS } from "@/utils/payments/paymentMethods";
import type { PayerPayment, PaySource } from "../payerPayment";

const labelClass = "block text-xs text-stone-500 mb-1";
const switchClass = "mt-1 min-h-11 text-sm text-stone-600 underline underline-offset-4";
const inputClass =
  "h-11 w-full min-w-0 appearance-none border border-stone-300 bg-white text-stone-800 rounded px-3 text-base";

export function CheckDetailsFields({
  title,
  onTitleChange,
  date,
  onDateChange,
  note,
  onNoteChange,
  participants,
  paidBy,
  onPaidByChange,
  venmoHandle,
  onVenmoHandleChange,
  payment,
  onPaySourceChange,
  onTogglePaymentMethod,
  savedMethodsPrompt,
}: {
  title: string;
  onTitleChange: (title: string) => void;
  date: string | null;
  onDateChange: (date: string | null) => void;
  note: string;
  onNoteChange: (note: string) => void;
  participants: Person[];
  paidBy: string | null;
  onPaidByChange: (personId: string | null) => void;
  venmoHandle: string;
  onVenmoHandleChange: (handle: string) => void;
  payment: PayerPayment;
  onPaySourceChange: (source: PaySource) => void;
  onTogglePaymentMethod: (key: string) => void;
  savedMethodsPrompt: string | null;
}) {
  const payerName = participants.find((p) => p.id === paidBy)?.name ?? null;
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="min-w-0 sm:flex-1">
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
        <div className="sm:w-40 sm:shrink-0">
          <label htmlFor="check-date" className={labelClass}>
            Date
          </label>
          <input
            id="check-date"
            type="date"
            value={date ?? ""}
            onChange={(e) => onDateChange(e.target.value === "" ? null : e.target.value)}
            className={`${inputClass} flex items-center [&::-webkit-date-and-time-value]:text-left`}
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
      {payerName !== null && payment.source === "saved" && (
        <div>
          <span className={labelClass}>Pay {payerName} with</span>
          <ul className="flex flex-wrap gap-2">
            {payment.choices.map(({ key, method, included }) => (
              <li key={key}>
                <button
                  type="button"
                  aria-pressed={included}
                  onClick={() => onTogglePaymentMethod(key)}
                  className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-left text-sm transition-colors ${
                    included
                      ? "border-transparent bg-stone-900 text-white"
                      : "border-stone-300 bg-white text-stone-500 line-through"
                  }`}
                >
                  <span className="font-medium">{PAYMENT_KINDS[method.kind].label}</span>
                  <span className={included ? "text-stone-300" : ""}>{method.handle}</span>
                </button>
              </li>
            ))}
          </ul>
          {payment.methods.length === 0 && (
            <p className="mt-2 text-sm text-stone-500">Friends won&apos;t see a way to pay.</p>
          )}
          <button type="button" className={switchClass} onClick={() => onPaySourceChange("typed")}>
            Type a Venmo handle instead
          </button>
        </div>
      )}
      {payerName !== null && payment.source === "typed" && (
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
          {payment.canSwitch ? (
            <button type="button" className={switchClass} onClick={() => onPaySourceChange("saved")}>
              {payment.savedBelongsTo === "payer"
                ? `Use ${payerName}'s saved payment methods`
                : "Use my saved payment methods"}
            </button>
          ) : (
            savedMethodsPrompt !== null && (
              <Link href="/account?from=/meal" className={`${switchClass} inline-flex items-center`}>
                {savedMethodsPrompt}
              </Link>
            )
          )}
        </div>
      )}
      <div>
        <label htmlFor="check-note" className={labelClass}>
          Note (optional)
        </label>
        <textarea
          id="check-note"
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          maxLength={MAX_NOTE_LENGTH}
          rows={2}
          placeholder="Thanks for coming!"
          className="w-full min-w-0 resize-none appearance-none rounded border border-stone-300 bg-white px-3 py-2 text-base text-stone-800"
        />
      </div>
    </div>
  );
}
