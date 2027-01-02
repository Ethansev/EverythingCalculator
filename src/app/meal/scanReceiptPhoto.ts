import { isRecord, parseScannedReceipt } from "@/utils/meal/receiptScan";
import type { ScannedReceipt } from "@/utils/meal/receiptScan";

const MAX_DIMENSION = 1600;
const SCAN_FAILED = "Couldn't read this receipt.";

export async function downscalePhoto(file: File): Promise<{ dataUrl: string; base64: string }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D context unavailable");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
  return { dataUrl, base64: dataUrl.slice(dataUrl.indexOf(",") + 1) };
}

export async function requestScan(base64: string): Promise<ScannedReceipt> {
  const response = await fetch("/api/scan-receipt", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ image: base64, mediaType: "image/jpeg" }),
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      isRecord(payload) && typeof payload.error === "string" ? payload.error : SCAN_FAILED
    );
  }
  const scan = parseScannedReceipt(payload);
  if (!scan) throw new Error(SCAN_FAILED);
  return scan;
}
