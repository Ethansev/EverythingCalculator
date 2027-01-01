import type { Metadata } from "next";
import { decodeCheckLink } from "@/utils/meal/checkLink";
import { formatCurrency } from "@/utils/meal/formatCurrency";
import { buildPersonView, personShareMessage } from "@/utils/meal/personShare";
import { FadedReceipt } from "../components/FadedReceipt";
import { PersonReceipt } from "../components/PersonReceipt";
import { SharedReceipt } from "../components/SharedReceipt";
import { CHECK_PATH } from "./redactCheckUrl";

type Props = {
  searchParams: Promise<{ d?: string | string[]; p?: string | string[] }>;
};

const first = (value: string | string[] | undefined): string | null =>
  typeof value === "string" ? value : (value?.[0] ?? null);

async function readLink({ searchParams }: Props) {
  const { d, p } = await searchParams;
  const token = first(d);
  const check = token === null ? null : await decodeCheckLink(token);
  if (token === null || check === null) return null;
  const personId = first(p);
  const view = personId === null ? null : buildPersonView(check.data, personId);
  return { token, check, view };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const link = await readLink(props);
  const robots = { index: false, follow: false };
  if (link === null) return { title: "Shared check", robots };
  const { check, view } = link;
  if (view === null || view.role === "payer") {
    return { title: { absolute: check.title }, openGraph: { title: check.title }, robots };
  }
  const title = `${view.person.name} owes ${formatCurrency(view.breakdown.total)} · ${check.title}`;
  const description = personShareMessage({
    name: view.person.name,
    amount: view.breakdown.total,
    title: check.title,
    date: check.data.date ?? null,
    payerName: view.payer?.name ?? null,
  });
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description },
    robots,
  };
}

export default async function SharedCheckPage(props: Props) {
  const link = await readLink(props);
  if (link === null) return <FadedReceipt />;
  const { token, check, view } = link;
  const fullCheckHref = `${CHECK_PATH}?d=${token}`;
  if (view === null) {
    return (
      <SharedReceipt check={check} personHref={(id) => `${fullCheckHref}&p=${id}`} />
    );
  }
  return (
    <PersonReceipt
      title={check.title}
      date={check.data.date ?? null}
      view={view}
      venmoHandle={check.venmoHandle}
      fullCheckHref={fullCheckHref}
    />
  );
}
