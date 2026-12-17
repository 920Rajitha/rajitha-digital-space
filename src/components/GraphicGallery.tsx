"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Loader2, Maximize2 } from "lucide-react";
import { driveFolders } from "@/config/portfolio";
import { useDriveList } from "@/lib/useDriveList";
import type { DriveItem } from "@/types/portfolio";
import ImageLightbox from "@/components/ImageLightbox";
import { GalleryEmpty, GalleryError } from "@/components/FolderState";

function GraphicCard({ item, onOpen }: { item: DriveItem; onOpen: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const ratio = item.width && item.height ? `${item.width} / ${item.height}` : "4 / 3";

  return (
    <li className="mb-4 break-inside-avoid sm:mb-5">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${item.title} fullscreen`}
        className="group relative block w-full overflow-hidden rounded-2xl border border-line bg-paper-2 text-left"
        style={{ aspectRatio: ratio }}
      >
        {!loaded && !failed && <div className="skeleton absolute inset-0" aria-hidden />}
        {failed ? (
          <div className="absolute inset-0 grid place-items-center p-4 text-center text-xs text-mute">
            Preview unavailable
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.thumbnailUrl}
            alt={item.title}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`size-full object-cover transition duration-700 group-hover:scale-[1.04] ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-ink/0 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-paper opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="line-clamp-2 text-sm font-medium">{item.title}</span>
          <Maximize2 className="size-4 shrink-0" aria-hidden />
        </span>
      </button>
    </li>
  );
}

export default function GraphicGallery() {
  const { items, status, error, loadMore, hasMore, loadingMore, retry } = useDriveList(
    "/api/portfolio/graphics",
    30,
  );
  const [index, setIndex] = useState<number | null>(null);

  if (status === "loading") {
    return (
      <div
        className="gallery-scroll"
        role="region"
        aria-busy="true"
        aria-label="Loading graphic designs"
      >
        <div className="columns-1 gap-4 sm:columns-2 sm:gap-5 lg:columns-3">
          {[1.25, 0.8, 1, 0.75, 1.1, 0.9].map((r, i) => (
            <div key={i} className="skeleton mb-4 break-inside-avoid rounded-2xl sm:mb-5" style={{ aspectRatio: String(r) }} />
          ))}
        </div>
      </div>
    );
  }
  if (status === "error") {
    return (
      <GalleryError
        code={error?.error}
        folderUrl={driveFolders.graphics}
        folderLabel="Graphic Design"
        onRetry={retry}
      />
    );
  }
  if (items.length === 0) {
    return <GalleryEmpty label="graphic designs" folderUrl={driveFolders.graphics} />;
  }

  return (
    <>
      <div className="gallery-scroll" role="region" aria-label="Graphic Design gallery">
        <ul className="columns-1 gap-4 sm:columns-2 sm:gap-5 lg:columns-3">
          {items.map((item, i) => (
            <GraphicCard key={item.id} item={item} onOpen={() => setIndex(i)} />
          ))}
        </ul>

        {hasMore && (
          <div className="mt-8 flex justify-center">
            <button type="button" onClick={loadMore} disabled={loadingMore} className="btn-ghost">
              {loadingMore && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {loadingMore ? "Loading…" : "Load more designs"}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {index !== null && (
          <ImageLightbox
            key="graphic-image-lightbox"
            items={items}
            index={index}
            onIndexChange={setIndex}
            onClose={() => setIndex(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
