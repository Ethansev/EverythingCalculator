import { useRef, useState } from "react";
import type { ScannedReceipt } from "@/utils/meal/receiptScan";
import { downscalePhoto, requestScan } from "./scanReceiptPhoto";

export type ReceiptPhoto = {
  id: string;
  imageUrl: string | null;
  progress:
    | { status: "reading" }
    | { status: "read"; scan: ScannedReceipt }
    | { status: "failed"; message: string };
};

type ReceiptPhotoHandlers = {
  initial: ReceiptPhoto[];
  onRead: (id: string, scan: ScannedReceipt) => void;
  onRemoved: (id: string) => void;
};

/** The receipt photos of one check, each scanned on its own as it is added. */
export function useReceiptPhotos({ initial, onRead, onRemoved }: ReceiptPhotoHandlers) {
  const [photos, setPhotos] = useState<ReceiptPhoto[]>(initial);
  const liveIds = useRef(new Set(initial.map((photo) => photo.id)));

  const update = (id: string, changes: Partial<ReceiptPhoto>) => {
    setPhotos((prev) => prev.map((photo) => (photo.id === id ? { ...photo, ...changes } : photo)));
  };

  const addPhoto = async (file: File) => {
    const id = crypto.randomUUID();
    liveIds.current.add(id);
    setPhotos((prev) => [...prev, { id, imageUrl: null, progress: { status: "reading" } }]);
    try {
      const { dataUrl, base64 } = await downscalePhoto(file);
      update(id, { imageUrl: dataUrl });
      const scan = await requestScan(base64);
      if (!liveIds.current.has(id)) return;
      update(id, { progress: { status: "read", scan } });
      onRead(id, scan);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Couldn't read this receipt.";
      update(id, { progress: { status: "failed", message } });
    }
  };

  const addPhotos = (files: File[]) => {
    for (const file of files) void addPhoto(file);
  };

  const removePhoto = (id: string) => {
    liveIds.current.delete(id);
    setPhotos((prev) => prev.filter((photo) => photo.id !== id));
    onRemoved(id);
  };

  return { photos, addPhotos, removePhoto };
}
