import type { Metadata } from "next";
import { CheckView, checkMetadata } from "../../meal/check/CheckView";
import { savedCheckLinks } from "../../meal/checkLinks";
import { loadCheck } from "../loadCheck";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return checkMetadata({ check: await loadCheck(id), personId: null });
}

export default async function SavedCheckPage({ params }: Props) {
  const { id } = await params;
  return <CheckView check={await loadCheck(id)} personId={null} links={savedCheckLinks(id)} />;
}
