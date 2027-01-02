/** off: this account may not send texts. setup: it may, but no texting service is configured yet. */
export type TextingStatus = "off" | "setup" | "ready";

export function isTextSender(email: string | null, allowlist: string | undefined): boolean {
  if (email === null || allowlist === undefined) return false;
  const wanted = email.trim().toLowerCase();
  if (wanted === "") return false;
  return allowlist
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .includes(wanted);
}
