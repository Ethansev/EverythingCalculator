"use client";

import Link from "next/link";
import { CircleUser } from "lucide-react";
import { useMe } from "./useMe";

export function AccountLink({ href, className }: { href: string; className: string }) {
  const state = useMe();
  if (state.status === "loading") return null;
  return (
    <Link href={href} className={`inline-flex h-11 items-center gap-2 text-sm font-medium ${className}`}>
      <CircleUser className="h-5 w-5" />
      {state.status === "signedIn" ? (state.me.firstName ?? "Account") : "Sign in"}
    </Link>
  );
}
