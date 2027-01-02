import { useState } from "react";

export function StartOverButton({ onConfirm }: { onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  return (
    <div className="mt-8 text-center">
      <button
        type="button"
        onClick={() => (armed ? onConfirm() : setArmed(true))}
        onBlur={() => setArmed(false)}
        className={`min-h-11 text-sm underline underline-offset-4 ${
          armed ? "text-red-400" : "text-stone-500 hover:text-stone-300"
        }`}
      >
        {armed ? "Tap again to clear this check" : "Start a new check"}
      </button>
    </div>
  );
}
