import { Instrument_Sans } from "next/font/google";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-receipt",
});

export function ReceiptBackdrop({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${instrumentSans.variable} font-receipt min-h-screen bg-[radial-gradient(1100px_500px_at_50%_-10%,#2a2320,#171412)] bg-[#171412]`}
    >
      {children}
    </div>
  );
}
