import Link from "next/link";

export function FadedReceipt() {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="receipt-paper px-6 py-10">
        <p className="text-base text-stone-700">This check link doesn&apos;t work</p>
        <p className="mt-2 text-sm text-stone-500">
          Part of it may have been cut off. Ask for the link again.
        </p>
        <Link
          href="/meal"
          className="mt-4 inline-block text-sm text-stone-600 underline underline-offset-4"
        >
          Split a new check
        </Link>
      </div>
    </main>
  );
}
