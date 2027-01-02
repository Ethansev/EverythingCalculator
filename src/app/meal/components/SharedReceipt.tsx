import { formatCheckDate } from "@/utils/meal/checkDate";
import type { SharedCheck } from "@/utils/meal/checkWire";
import { formatCurrency } from "@/utils/meal/formatCurrency";
import { buildPersonView, lineNote } from "@/utils/meal/personShare";
import { calculateSplit } from "@/utils/meal/splitCalculations";
import type { CheckLinks } from "../checkLinks";
import { WhoAreYou } from "./WhoAreYou";

export function SharedReceipt({ check, links }: { check: SharedCheck; links: CheckLinks }) {
  const { title, data } = check;
  const result = calculateSplit(data.items, data.charges, data.people);

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <div className="receipt-paper px-6 py-8">
        <h1 className="text-lg font-semibold text-stone-900">{title}</h1>
        {data.date !== undefined && (
          <p className="text-sm text-stone-500">{formatCheckDate(data.date)}</p>
        )}
        {data.note !== undefined && <p className="mt-3 text-base text-stone-700">{data.note}</p>}

        <WhoAreYou
          people={data.people.map(({ id, name }) => ({ id, name, href: links.person(id) }))}
          rememberPath={links.rememberPath}
        />

        <div className="mt-8 space-y-8">
          {data.people.map((person) => {
            const view = buildPersonView(data, person.id);
            if (!view) return null;
            const charges = view.breakdown.chargeShares.filter((c) => c.amount !== 0);
            return (
              <section key={person.id}>
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-base font-semibold text-stone-900">
                    {person.name}
                    {view.role === "payer" && (
                      <span className="font-normal text-stone-500"> paid the bill</span>
                    )}
                  </h2>
                  <span className="text-base font-semibold tabular-nums text-stone-900">
                    {formatCurrency(view.breakdown.total)}
                  </span>
                </div>
                <ul className="mt-2 divide-y divide-stone-200 border-y border-stone-200 text-sm">
                  {view.lines.map((line, i) => (
                    <li
                      key={`${line.itemId}-${i}`}
                      className="flex items-baseline justify-between gap-4 py-2"
                    >
                      <div>
                        <p className="text-stone-900">{line.name}</p>
                        {lineNote(line) !== null && (
                  <p className="text-stone-500">{lineNote(line)}</p>
                )}
                      </div>
                      <span className="tabular-nums text-stone-900">
                        {formatCurrency(line.amount)}
                      </span>
                    </li>
                  ))}
                  {charges.map((charge) => (
                    <li
                      key={charge.chargeId}
                      className="flex items-baseline justify-between gap-4 py-2 text-stone-500"
                    >
                      <span>{charge.label}</span>
                      <span className="tabular-nums">{formatCurrency(charge.amount)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <ul className="mt-8 border-t-2 border-stone-900 pt-3 text-sm text-stone-600">
          <li className="flex justify-between py-1">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatCurrency(result.subtotal)}</span>
          </li>
          {result.charges.map((charge) => (
            <li key={charge.chargeId} className="flex justify-between py-1">
              <span>{charge.label}</span>
              <span className="tabular-nums">{formatCurrency(charge.amount)}</span>
            </li>
          ))}
          <li className="flex justify-between py-1 text-base font-semibold text-stone-900">
            <span>Total</span>
            <span className="tabular-nums">{formatCurrency(result.grandTotal)}</span>
          </li>
        </ul>
      </div>
    </main>
  );
}
