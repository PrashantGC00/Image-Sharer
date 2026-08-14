"use client";

import { useEffect, useState } from "react";
import { deleteImage, imageSrc } from "@/lib/api";
import { TTL_MS, type TrackedImage } from "@/lib/useTrackedImages";

const RADIUS = 15;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function formatRemaining(ms: number): string {
  if (ms <= 0) return "0:00";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function ImageCard({
  image,
  onDeleted,
}: {
  image: TrackedImage;
  onDeleted: (id: string) => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const elapsed = now - image.uploadedAt;
  const remaining = Math.max(TTL_MS - elapsed, 0);
  const fraction = remaining / TTL_MS;
  const dashOffset = CIRCUMFERENCE * (1 - fraction);
  const isFading = fraction < 0.5;
  const expired = remaining <= 0;

  const url = imageSrc(image.path);

  async function handleCopy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteImage(image.id);
    } catch (err) {
      console.log(err)
    } finally {
      onDeleted(image.id);
    }
  }

  return (
    <div
      className="group relative overflow-hidden rounded-sm border transition-all duration-700"
      style={{
        borderColor: expired ? "#3A362E" : "#3A362E",
        opacity: expired ? 0.35 : 0.55 + fraction * 0.45,
        filter: `saturate(${0.4 + fraction * 0.6}) contrast(${0.85 + fraction * 0.15})`,
      }}
    >
      <div className="aspect-square w-full bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt="Uploaded"
          className="h-full w-full object-cover"
          draggable={false}
        />
      </div>

      <div className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white backdrop-blur-sm">
        <svg width="36" height="36" viewBox="0 0 36 36" className="absolute -rotate-90">
          <circle
            cx="18"
            cy="18"
            r={RADIUS}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <circle
            cx="18"
            cy="18"
            r={RADIUS}
            fill="none"
            stroke={isFading ? "#000000" : "#000000"}
            strokeWidth="2"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            className="transition-[stroke-dashoffset] duration-1000 ease-linear"
          />
        </svg>
        <span className="font-mono text-[9px] text-red-400">
          {formatRemaining(remaining)}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between gap-2 bg-white p-2 backdrop-blur-sm transition-transform duration-300 group-hover:translate-y-0">
        <button
          onClick={handleCopy}
          className="flex-1 rounded-sm border border-[#3A362E] cursor-pointer hover:bg-blue-200 px-2 py-1.5 font-mono text-[11px] transition-colors"
        >
          {copied ? "copied" : "copy link"}
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="rounded-sm border border-[#3A362E] cursor-pointer hover:bg-red-200 px-2 py-1.5 font-mono text-[11px] transition-colors disabled:opacity-40"
        >
          {deleting ? "…" : "delete"}
        </button>
      </div>

      {expired && (
        <div className="absolute inset-0 flex items-center justify-center bg-transparent">
          <span className="font-mono text-xs text-red-800">expired</span>
        </div>
      )}
    </div>
  );
}
