"use client";

import { Analytics } from "@vercel/analytics/next";
import { redactCheckUrl } from "./redactCheckUrl";

export function CheckAnalytics() {
  return (
    <Analytics beforeSend={(event) => ({ ...event, url: redactCheckUrl(event.url) })} />
  );
}
