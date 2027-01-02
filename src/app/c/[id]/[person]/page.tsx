import type { Metadata } from "next";
import Link from "next/link";
import { loadInviteView } from "../../../invite/loadInviteView";
import { CheckView, checkMetadata } from "../../../meal/check/CheckView";
import { savedCheckLinks } from "../../../meal/checkLinks";
import { loadCheck } from "../../loadCheck";

type Props = {
  params: Promise<{ id: string; person: string }>;
  searchParams: Promise<{ f?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, person } = await params;
  return checkMetadata({ check: await loadCheck(id), personId: person });
}

async function openInvite(token: string | string[] | undefined) {
  if (typeof token !== "string") return null;
  const { view } = await loadInviteView(token);
  return view.kind === "signedOut" || view.kind === "offer" ? { token, owner: view.owner } : null;
}

export default async function SavedPersonPage({ params, searchParams }: Props) {
  const [{ id, person }, { f }] = await Promise.all([params, searchParams]);
  const [check, invite] = await Promise.all([loadCheck(id), openInvite(f)]);
  return (
    <>
      <CheckView check={check} personId={person} links={savedCheckLinks(id)} />
      {invite !== null && (
        <Link
          href={`/invite/${invite.token}`}
          className="-mt-4 block pb-10 text-center text-sm text-stone-400 underline underline-offset-4 hover:text-white"
        >
          Link your account with {invite.owner}
        </Link>
      )}
    </>
  );
}
