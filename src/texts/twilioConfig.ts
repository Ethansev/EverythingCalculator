import { isTextSender } from "./textingAccess";
import type { TextingStatus } from "./textingAccess";

export type TwilioConfig = { accountSid: string; authToken: string; from: string };

export function twilioConfig(): TwilioConfig | null {
  const { TWILIO_ACCOUNT_SID: accountSid, TWILIO_AUTH_TOKEN: authToken, TWILIO_FROM: from } = process.env;
  if (!accountSid || !authToken || !from) return null;
  return { accountSid, authToken, from };
}

export function textingStatus(email: string | null): TextingStatus {
  if (!isTextSender(email, process.env.TEXT_SENDER_EMAILS)) return "off";
  return twilioConfig() === null ? "setup" : "ready";
}
