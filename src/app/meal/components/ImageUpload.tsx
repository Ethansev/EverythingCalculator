"use client";

import { useRef } from "react";
import { useDropzone } from "react-dropzone";
import { Camera, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { describeScan } from "@/utils/meal/describeScan";
import { formatCurrency } from "@/utils/meal/formatCurrency";
import type { ReceiptPhoto } from "../useReceiptPhotos";

type ImageUploadProps = {
  photos: ReceiptPhoto[];
  onAddPhotos: (files: File[]) => void;
  onRemovePhoto: (id: string) => void;
  onStartFromScratch: () => void;
};

function ReceiptPhotoRow({ photo, onRemove }: { photo: ReceiptPhoto; onRemove: () => void }) {
  const { progress } = photo;
  return (
    <li className="flex items-center gap-3 rounded-lg border border-stone-200 p-2">
      {photo.imageUrl === null ? (
        <span className="h-16 w-12 shrink-0 rounded bg-stone-100" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.imageUrl} alt="" className="h-16 w-12 shrink-0 rounded object-cover" />
      )}
      <p aria-live="polite" className="min-w-0 flex-1">
        {progress.status === "reading" && (
          <span className="animate-pulse text-stone-600">Reading…</span>
        )}
        {progress.status === "read" && (
          <span className="font-medium text-stone-800">{describeScan(progress.scan)}</span>
        )}
        {progress.status === "failed" && (
          <span className="text-sm text-amber-800">{progress.message}</span>
        )}
      </p>
      {progress.status === "read" && progress.scan.total !== null && (
        <span className="tabular-nums text-stone-600">{formatCurrency(progress.scan.total)}</span>
      )}
      <button
        type="button"
        aria-label="Remove receipt"
        onClick={onRemove}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-800"
      >
        <X className="h-4 w-4" />
      </button>
    </li>
  );
}

export function ImageUpload({
  photos,
  onAddPhotos,
  onRemovePhoto,
  onStartFromScratch,
}: ImageUploadProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onAddPhotos,
    accept: { "image/*": [".jpeg", ".jpg", ".png", ".webp", ".gif"] },
  });
  const hasPhotos = photos.length > 0;
  const nothingRead = photos.every((photo) => photo.progress.status !== "read");

  return (
    <div className="space-y-3">
      {hasPhotos && (
        <ul className="space-y-2">
          {photos.map((photo) => (
            <ReceiptPhotoRow
              key={photo.id}
              photo={photo}
              onRemove={() => onRemovePhoto(photo.id)}
            />
          ))}
        </ul>
      )}

      <div
        {...getRootProps()}
        className={`rounded-lg border-2 border-dashed px-4 text-center transition-colors ${
          hasPhotos ? "py-5" : "py-10"
        } ${isDragActive ? "border-green-600 bg-green-50" : "border-stone-300"}`}
      >
        <input {...getInputProps()} />
        <h2 className={`font-semibold text-stone-800 ${hasPhotos ? "text-base" : "text-lg"}`}>
          {isDragActive ? "Drop the photo" : hasPhotos ? "Add another receipt" : "Scan a receipt"}
        </h2>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button
            onClick={(event) => {
              event.stopPropagation();
              cameraInputRef.current?.click();
            }}
            className="h-11 bg-green-600 px-5 text-white hover:bg-green-500"
          >
            <Camera className="mr-2 h-4 w-4" />
            Take photo
          </Button>
          <Button
            variant="outline"
            className="h-11 border-stone-300 px-5 text-stone-700 hover:bg-stone-100"
          >
            Choose photos
          </Button>
        </div>
      </div>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onAddPhotos([file]);
          event.target.value = "";
        }}
      />
      {nothingRead && (
        <button
          type="button"
          onClick={onStartFromScratch}
          className="block h-11 w-full text-center text-sm text-stone-600 underline underline-offset-4"
        >
          Enter it by hand
        </button>
      )}
    </div>
  );
}
