import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { buildPersonView } from "@/utils/meal/personShare";
import { CheckView, checkMetadata } from "../../meal/check/CheckView";
import { savedCheckLinks } from "../../meal/checkLinks";
import { loadCheck } from "../loadCheck";
import { REMEMBERED_PERSON_COOKIE } from "../rememberedPerson";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ all?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return checkMetadata({ check: await loadCheck(id), personId: null });
}

export default async function SavedCheckPage({ params, searchParams }: Props) {
  const { id } = await params;
  const check = await loadCheck(id);
  const links = savedCheckLinks(id);
  if (check !== null && (await searchParams).all === undefined) {
    const remembered = (await cookies()).get(REMEMBERED_PERSON_COOKIE)?.value;
    if (remembered !== undefined && buildPersonView(check.data, remembered) !== null) {
      redirect(links.person(remembered));
    }
  }
  return <CheckView check={check} personId={null} links={links} />;
}
