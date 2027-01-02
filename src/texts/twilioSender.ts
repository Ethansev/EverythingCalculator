import twilio from "twilio";
import { isRecord } from "@/utils/meal/receiptScan";
import type { TextSender } from "./sendTexts";
import { twilioConfig } from "./twilioConfig";

/** https://www.twilio.com/docs/api/errors/21610 */
const UNSUBSCRIBED_RECIPIENT = 21610;

/** TWILIO_FROM is a phone number, or a Messaging Service SID (MG…). */
export function twilioSender(): TextSender | null {
  const config = twilioConfig();
  if (config === null) return null;
  const client = twilio(config.accountSid, config.authToken);
  const origin = config.from.startsWith("MG") ? { messagingServiceSid: config.from } : { from: config.from };
  return async (to, body) => {
    try {
      await client.messages.create({ to, body, ...origin });
      return "sent";
    } catch (error) {
      if (isRecord(error) && error.code === UNSUBSCRIBED_RECIPIENT) return "optedOut";
      throw error;
    }
  };
}
