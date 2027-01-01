export function ReceiptSurface({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`receipt-paper px-5 py-6 sm:px-8 mt-3 ${className}`}>{children}</div>
  );
}
