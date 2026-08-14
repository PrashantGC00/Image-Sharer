"use client";

import { useCallback, useRef, useState } from "react";
import { uploadImage } from "@/lib/api";

export function Dropzone({
  onUploaded,
}: {
  onUploaded: (id: string, path: string) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setIsUploading(true);
      try {
        const result = await uploadImage(file);
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api"}/images/${result.file}`
        );
        const meta = await res.json();
        onUploaded(result.file, meta.path);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setIsUploading(false);
      }
    },
    [onUploaded]
  );

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed px-6 py-14 text-center transition-colors duration-300 ${
          isDragging
            ? "border-red-400 bg-blue-500/5"
            : "border-black hover:border-black"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-black">
          {isUploading ? "developing…" : "drop image, or click to select"}
        </span>
        <span className="mt-2 text-[11px] text-black/70">
          jpg · png · webp · gif — expires in 5 minutes
        </span>
      </div>
      {error && (
        <p className="mt-2 font-mono text-[11px] text-black">{error}</p>
      )}
    </div>
  );
}
