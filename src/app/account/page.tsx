import Link from "next/link";
import { currentUser, signInConfigured } from "@/auth";
import { Button } from "@/components/ui/button";
import { listFriends } from "@/db/friends";
import { listPaymentMethods } from "@/db/paymentMethods";
import { formatPhone } from "@/utils/friends/phone";
import { PAYMENT_KINDS } from "@/utils/payments/paymentMethods";
import { AddFriend } from "./AddFriend";
import { AddPaymentMethod } from "./AddPaymentMethod";
import { removeFriendAction, removePaymentMethodAction, signInWithGoogle, signOutOfAccount } from "./actions";

function SignedOut({ fromCheck, failed }: { fromCheck: boolean; failed: boolean }) {
  return (
    <>
      <h1 className="text-lg font-semibold text-stone-900">Account</h1>
      <p className="mt-2 text-base text-stone-600">
        Sign in to save how people can pay you, so every check you split already has it.
      </p>
      {failed && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          Sign-in didn&apos;t go through. Try again.
        </p>
      )}
      {signInConfigured() ? (
        <form action={signInWithGoogle}>
          {fromCheck && <input type="hidden" name="from" value="/meal" />}
          <Button type="submit" className="mt-6 h-12 w-full bg-stone-900 text-base text-white hover:bg-stone-700">
            Continue with Google
          </Button>
        </form>
      ) : (
        <p className="mt-6 text-sm text-stone-500">Sign-in isn&apos;t set up on this site yet.</p>
      )}
    </>
  );
}

async function SignedIn({ user }: { user: { id: string; name: string | null; email: string | null } }) {
  const [methods, friends] = await Promise.all([listPaymentMethods(user.id), listFriends(user.id)]);
  return (
    <>
      <h1 className="text-lg font-semibold text-stone-900">{user.name ?? "Account"}</h1>
      {user.email !== null && <p className="text-sm text-stone-500">{user.email}</p>}

      <h2 className="mt-8 text-base font-semibold text-stone-900">How people can pay you</h2>
      {methods.length > 0 && (
        <ul className="mt-2 divide-y divide-stone-200 border-y border-stone-200">
          {methods.map((method) => (
            <li key={method.id} className="flex min-h-12 items-center gap-3 py-1">
              <span className="w-20 shrink-0 text-sm text-stone-500">
                {PAYMENT_KINDS[method.kind].label}
              </span>
              <span className="min-w-0 flex-1 truncate text-stone-900">{method.handle}</span>
              <form action={removePaymentMethodAction}>
                <input type="hidden" name="id" value={method.id} />
                <button
                  type="submit"
                  aria-label={`Remove ${PAYMENT_KINDS[method.kind].label} ${method.handle}`}
                  className="h-11 px-2 text-sm text-stone-500 underline underline-offset-4 hover:text-stone-900"
                >
                  Remove
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
      <AddPaymentMethod />

      <h2 className="mt-8 text-base font-semibold text-stone-900">Friends you split with</h2>
      {friends.length > 0 && (
        <ul className="mt-2 divide-y divide-stone-200 border-y border-stone-200">
          {friends.map((friend) => (
            <li key={friend.id} className="flex min-h-12 items-center gap-3 py-1">
              <span className="min-w-0 flex-1 truncate text-stone-900">{friend.name}</span>
              {friend.phone !== null && (
                <span className="shrink-0 text-sm tabular-nums text-stone-500">{formatPhone(friend.phone)}</span>
              )}
              <form action={removeFriendAction}>
                <input type="hidden" name="id" value={friend.id} />
                <button
                  type="submit"
                  aria-label={`Remove ${friend.name}`}
                  className="h-11 px-2 text-sm text-stone-500 underline underline-offset-4 hover:text-stone-900"
                >
                  Remove
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
      <AddFriend />

      <form action={signOutOfAccount} className="mt-8 text-center">
        <button type="submit" className="h-11 text-sm text-stone-600 underline underline-offset-4">
          Sign out
        </button>
      </form>
    </>
  );
}

type Props = { searchParams: Promise<{ from?: string | string[]; error?: string | string[] }> };

export default async function AccountPage({ searchParams }: Props) {
  const user = await currentUser();
  const { from, error } = await searchParams;
  const fromCheck = from === "/meal";
  return (
    <main className="mx-auto max-w-md px-4 pt-20 pb-10">
      <div className="receipt-paper px-6 py-8">
        {user === null ? <SignedOut fromCheck={fromCheck} failed={error !== undefined} /> : <SignedIn user={user} />}
      </div>
      {fromCheck && (
        <Link
          href="/meal"
          className="mt-6 block text-center text-sm text-stone-400 underline underline-offset-4 hover:text-white"
        >
          Back to your check
        </Link>
      )}
    </main>
  );
}
