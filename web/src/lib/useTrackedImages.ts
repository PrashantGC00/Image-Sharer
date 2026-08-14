"use client";

import { useCallback, useEffect, useState } from "react";

export const TTL_MS = 5 * 60 * 1000;

export interface TrackedImage {
  id: string;
  path: string;
  uploadedAt: number;
}

const STORAGE_KEY = "image_sharer.tracked";

function load(): TrackedImage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: TrackedImage[] = JSON.parse(raw);
    return parsed.filter((img) => Date.now() - img.uploadedAt < TTL_MS);
  } catch {
    return [];
  }
}

function persist(images: TrackedImage[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
}

export function useTrackedImages() {
  const [images, setImages] = useState<TrackedImage[]>([]);

  useEffect(() => {
    setImages(load());
  }, []);

  const addImage = useCallback((img: Omit<TrackedImage, "uploadedAt">) => {
    setImages((prev) => {
      const next = [{ ...img, uploadedAt: Date.now() }, ...prev];
      persist(next);
      return next;
    });
  }, []);

  const removeImage = useCallback((id: string) => {
    setImages((prev) => {
      const next = prev.filter((img) => img.id !== id);
      persist(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setImages((prev) => {
        const next = prev.filter((img) => Date.now() - img.uploadedAt < TTL_MS);
        if (next.length !== prev.length) persist(next);
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return { images, addImage, removeImage };
}
