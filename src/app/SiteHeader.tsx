"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calculator } from "lucide-react";
import { AccountLink } from "./account/AccountLink";
import { siteHeaderTone } from "./siteHeaderTone";

const TONE_CLASSES = {
  backdrop: "text-stone-300 hover:text-white",
  page: "text-gray-700 hover:text-gray-900 dark:text-gray-200 dark:hover:text-white",
};

export function SiteHeader() {
  const pathname = usePathname();
  const tone = siteHeaderTone(pathname);
  if (tone === "hidden") return null;
  const className = TONE_CLASSES[tone];
  return (
    <header className="absolute inset-x-0 top-0 z-10">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/" className={`inline-flex h-11 items-center gap-2 text-sm font-semibold ${className}`}>
          <Calculator className="h-5 w-5" />
          Everything Calculator
        </Link>
        <AccountLink
          href={pathname === "/meal" ? "/account?from=/meal" : "/account"}
          className={className}
        />
      </div>
    </header>
  );
}
