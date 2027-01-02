import type { Metadata } from "next";
import { ReceiptBackdrop } from "../meal/components/ReceiptBackdrop";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <ReceiptBackdrop>{children}</ReceiptBackdrop>;
}
