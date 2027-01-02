import { toCheckWire } from "@/utils/meal/checkWire";
import { isRecord } from "@/utils/meal/receiptScan";
import type { CheckStore } from "./checkSaver";

const JSON_HEADERS = { "content-type": "application/json" };

export const checkApi: CheckStore = {
  async create(check) {
    const response = await fetch("/api/checks", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify(toCheckWire(check)),
    });
    if (!response.ok) throw new Error(`Saving the check answered ${response.status}.`);
    const body: unknown = await response.json();
    if (!isRecord(body) || typeof body.id !== "string" || typeof body.editToken !== "string") {
      throw new Error("Saving the check answered without an id.");
    }
    return { id: body.id, editToken: body.editToken };
  },

  async update(saved, check) {
    const response = await fetch(`/api/checks/${saved.id}`, {
      method: "PUT",
      headers: JSON_HEADERS,
      body: JSON.stringify({ editToken: saved.editToken, check: toCheckWire(check) }),
    });
    if (!response.ok) throw new Error(`Updating the check answered ${response.status}.`);
  },
};
