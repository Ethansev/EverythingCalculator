import Link from "next/link";
import { signInConfigured } from "@/auth";
import { Button } from "@/components/ui/button";
import type { InviteView } from "@/utils/friends/invite";
import { signInWithGoogle } from "../../account/actions";
import { linkAccountAction } from "../actions";
import { loadInviteView } from "../loadInviteView";

const buttonClass = "mt-6 h-12 w-full bg-stone-900 text-base text-white hover:bg-stone-700";
const bodyClass = "mt-2 text-base text-stone-600";

function WhatLinkingShares({ owner, friendName }: { owner: string; friendName: string }) {
  return (
    <>
      <p className={bodyClass}>
        {owner} saved you as {friendName} on their friends list.
      </p>
      <p className={bodyClass}>
        Linking lets {owner} put the payment methods you save on checks you covered, so everyone on the
        check can pay you back. You can unlink from your account page.
      </p>
    </>
  );
}

function InviteBody({ view, token }: { view: InviteView; token: string }) {
  switch (view.kind) {
    case "missing":
      return (
        <>
          <h1 className="text-lg font-semibold text-stone-900">This invite doesn&apos;t work</h1>
          <p className={bodyClass}>The link may be cut short, or your friend removed the entry it came from.</p>
        </>
      );
    case "taken":
      return (
        <>
          <h1 className="text-lg font-semibold text-stone-900">This invite was already used</h1>
          <p className={bodyClass}>Another account is linked with it.</p>
        </>
      );
    case "own":
      return (
        <>
          <h1 className="text-lg font-semibold text-stone-900">Your invite for {view.friendName}</h1>
          <p className={bodyClass}>
            Send this page&apos;s link to {view.friendName}. Once they sign in and link, their payment
            methods fill in when they cover a check.
          </p>
          <Link href="/account" className="mt-6 inline-block text-sm text-stone-600 underline underline-offset-4">
            Back to your account
          </Link>
        </>
      );
    case "linked":
      return (
        <>
          <h1 className="text-lg font-semibold text-stone-900">You&apos;re linked with {view.owner}</h1>
          <p className={bodyClass}>
            {view.owner} can put the payment methods you save on checks you covered.
          </p>
          <Link href="/account" className="mt-6 inline-block text-sm text-stone-600 underline underline-offset-4">
            Add how people can pay you
          </Link>
        </>
      );
    case "signedOut":
      return (
        <>
          <h1 className="text-lg font-semibold text-stone-900">Link with {view.owner}</h1>
          <WhatLinkingShares owner={view.owner} friendName={view.friendName} />
          {signInConfigured() ? (
            <form action={signInWithGoogle}>
              <input type="hidden" name="from" value={`/invite/${token}`} />
              <Button type="submit" className={buttonClass}>
                Continue with Google
              </Button>
            </form>
          ) : (
            <p className="mt-6 text-sm text-stone-500">Sign-in isn&apos;t set up on this site yet.</p>
          )}
        </>
      );
    case "offer":
      return (
        <>
          <h1 className="text-lg font-semibold text-stone-900">Link with {view.owner}</h1>
          <WhatLinkingShares owner={view.owner} friendName={view.friendName} />
          <form action={linkAccountAction}>
            <input type="hidden" name="token" value={token} />
            <Button type="submit" className={buttonClass}>
              Link with {view.owner}
            </Button>
          </form>
        </>
      );
  }
}

type Props = { params: Promise<{ token: string }> };

export default async function InvitePage({ params }: Props) {
  const { token } = await params;
  const { view } = await loadInviteView(token);
  return (
    <main className="mx-auto max-w-md px-4 pt-20 pb-10">
      <div className="receipt-paper px-6 py-8">
        <InviteBody view={view} token={token} />
      </div>
    </main>
  );
}
