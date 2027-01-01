export function ReceiptSurface({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`receipt-paper px-5 py-8 sm:px-10 my-3 ${className}`}>{children}</div>
  );
}
