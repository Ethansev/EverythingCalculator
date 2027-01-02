import type { Metadata } from "next";
import { decodeCheckLink } from "@/utils/meal/checkLink";
import { tokenCheckLinks } from "../checkLinks";
import { CheckView, checkMetadata } from "./CheckView";

type Props = {
  searchParams: Promise<{ d?: string | string[]; p?: string | string[] }>;
};

const first = (value: string | string[] | undefined): string | null =>
  typeof value === "string" ? value : (value?.[0] ?? null);

async function readLink({ searchParams }: Props) {
  const { d, p } = await searchParams;
  const token = first(d) ?? "";
  return { token, check: await decodeCheckLink(token), personId: first(p) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return checkMetadata(await readLink(props));
}

export default async function SharedCheckPage(props: Props) {
  const { token, check, personId } = await readLink(props);
  return <CheckView check={check} personId={personId} links={tokenCheckLinks(token)} />;
}
