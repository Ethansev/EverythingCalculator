export type ParsedPhone = { ok: true; phone: string | null } | { ok: false };

/** Stored form is E.164; a bare ten-digit number is taken to be a US one. */
export function parsePhone(raw: unknown): ParsedPhone {
  if (raw === null || raw === undefined) return { ok: true, phone: null };
  if (typeof raw !== "string") return { ok: false };
  const typed = raw.trim();
  if (typed === "") return { ok: true, phone: null };
  if (!/^\+?[\d\s().-]+$/.test(typed)) return { ok: false };
  const digits = typed.replace(/\D/g, "");
  if (typed.startsWith("+")) {
    return digits.length >= 8 && digits.length <= 15 ? { ok: true, phone: `+${digits}` } : { ok: false };
  }
  if (digits.length === 10) return { ok: true, phone: `+1${digits}` };
  if (digits.length === 11 && digits.startsWith("1")) return { ok: true, phone: `+${digits}` };
  return { ok: false };
}

export function formatPhone(phone: string): string {
  const us = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(phone);
  return us === null ? phone : `(${us[1]}) ${us[2]}-${us[3]}`;
}

export const smsLink = (phone: string, message: string): string =>
  `sms:${phone}?&body=${encodeURIComponent(message)}`;
