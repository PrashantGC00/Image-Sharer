"use client";

import { Dropzone } from "@/components/Dropzone";
import { ImageCard } from "@/components/ImageCard";
import { useTrackedImages } from "@/lib/useTrackedImages";

export default function Home() {
  const { images, addImage, removeImage } = useTrackedImages();

  return (
    <main className="min-h-screen px-6 py-16 text-black">
      <div className="mx-auto max-w-2xl">
        <header className="mb-10">
          <h1 className="font-mono text-sm uppercase tracking-[0.3em] text-black">
            Image Sharer
          </h1>
          <p className="mt-2 text-sm text-black">
            Every upload gets a link. Every link fades in 5 minutes.
          </p>
        </header>

        <Dropzone onUploaded={(id, path) => addImage({ id, path })} />

        {images.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((img) => (
              <ImageCard key={img.id} image={img} onDeleted={removeImage} />
            ))}
          </div>
        ) : (
          <p className="mt-10 text-center font-mono text-[11px] text-black">
            nothing uploaded yet
          </p>
        )}
      </div>
    </main>
  );
}
