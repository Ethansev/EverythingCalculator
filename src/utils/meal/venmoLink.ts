export function venmoPayLink(input: {
  handle: string | null;
  amount: number;
  title: string;
}): string | null {
  const { handle, amount, title } = input;
  if (handle === null) return null;
  const note = encodeURIComponent(`🧾 ${title}`);
  return `https://venmo.com/${handle}?txn=pay&amount=${amount.toFixed(2)}&note=${note}`;
}

export function normalizeVenmoHandle(input: string): string | null {
  const handle = input.trim().replace(/^@/, "");
  return /^[A-Za-z0-9_-]{1,60}$/.test(handle) ? handle : null;
}
