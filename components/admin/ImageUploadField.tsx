"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { uploadImage } from "@/components/admin/upload-image";

export function ImageUploadField({
  name,
  label,
  defaultValue = "",
}: {
  name: string;
  label: string;
  defaultValue?: string;
}) {
  const [url, setUrl] = useState(defaultValue);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onPick(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      setUrl(await uploadImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink-900">{label}</p>
      <input type="hidden" name={name} value={url} />

      {url ? (
        <div className="relative w-full max-w-sm overflow-hidden rounded-xl border border-black/10">
          {/* eslint-disable-next-line @next/next/no-img-element -- preview of an uploaded image */}
          <img src={url} alt="" className="aspect-[16/9] w-full object-cover" />
          <button
            type="button"
            onClick={() => setUrl("")}
            aria-label="Remove image"
            className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-ink-900 shadow hover:bg-white"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="flex w-full max-w-sm flex-col items-center gap-2 rounded-xl border-2 border-dashed border-black/10 px-4 py-8 text-sm text-ink-900/70 hover:border-brand-500 hover:text-brand-700 disabled:opacity-50"
        >
          <ImagePlus size={22} />
          {uploading ? "Uploading..." : "Upload an image (PNG, JPG, WebP or GIF, max 2 MB)"}
        </button>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => onPick(e.target.files?.[0])}
      />
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
}
