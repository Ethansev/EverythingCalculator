import type { Metadata } from "next";
import { CheckView, checkMetadata } from "../../../meal/check/CheckView";
import { savedCheckLinks } from "../../../meal/checkLinks";
import { loadCheck } from "../../loadCheck";

type Props = { params: Promise<{ id: string; person: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, person } = await params;
  return checkMetadata({ check: await loadCheck(id), personId: person });
}

export default async function SavedPersonPage({ params }: Props) {
  const { id, person } = await params;
  return <CheckView check={await loadCheck(id)} personId={person} links={savedCheckLinks(id)} />;
}
