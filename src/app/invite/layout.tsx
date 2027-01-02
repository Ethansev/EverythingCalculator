import type { Metadata } from "next";
import { ReceiptBackdrop } from "../meal/components/ReceiptBackdrop";

export const metadata: Metadata = {
  title: "Link your account",
  robots: { index: false, follow: false },
};

export default function InviteLayout({ children }: { children: React.ReactNode }) {
  return <ReceiptBackdrop>{children}</ReceiptBackdrop>;
}
