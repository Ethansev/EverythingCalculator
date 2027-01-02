import type { Metadata } from "next";
import type { SharedCheck } from "@/utils/meal/checkWire";
import { formatCurrency } from "@/utils/meal/formatCurrency";
import { buildPersonView, personShareMessage } from "@/utils/meal/personShare";
import type { CheckLinks } from "../checkLinks";
import { FadedReceipt } from "../components/FadedReceipt";
import { PersonReceipt } from "../components/PersonReceipt";
import { SharedReceipt } from "../components/SharedReceipt";

type Props = {
  check: SharedCheck | null;
  personId: string | null;
};

export function checkMetadata({ check, personId }: Props): Metadata {
  const robots = { index: false, follow: false };
  if (check === null) return { title: "Shared check", robots };
  const view = personId === null ? null : buildPersonView(check.data, personId);
  if (view === null || view.role === "payer") {
    return { title: { absolute: check.title }, openGraph: { title: check.title }, robots };
  }
  const title = `${view.person.name} owes ${formatCurrency(view.breakdown.total)} · ${check.title}`;
  const description = personShareMessage({
    name: view.person.name,
    amount: view.breakdown.total,
    title: check.title,
    date: check.data.date ?? null,
    note: check.data.note ?? null,
    payerName: view.payer?.name ?? null,
  });
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description },
    robots,
  };
}

export function CheckView({ check, personId, links }: Props & { links: CheckLinks }) {
  if (check === null) return <FadedReceipt />;
  const view = personId === null ? null : buildPersonView(check.data, personId);
  if (view === null) return <SharedReceipt check={check} links={links} />;
  return (
    <PersonReceipt
      title={check.title}
      date={check.data.date ?? null}
      note={check.data.note ?? null}
      view={view}
      paymentMethods={check.paymentMethods}
      fullCheckHref={links.full}
    />
  );
}
