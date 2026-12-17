"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Loader2, Play } from "lucide-react";
import { driveFolders } from "@/config/portfolio";
import { useDriveList } from "@/lib/useDriveList";
import { formatDuration } from "@/lib/utils";
import type { DriveItem } from "@/types/portfolio";
import VideoPlayer from "@/components/VideoPlayer";
import { GalleryEmpty, GalleryError } from "@/components/FolderState";

function VideoCard({ item, onOpen }: { item: DriveItem; onOpen: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const duration = formatDuration(item.durationMs);

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Play ${item.title}`}
        className="group block w-full text-left"
      >
        <span className="relative block aspect-video overflow-hidden rounded-2xl border border-line bg-ink">
          {!loaded && !failed && <span className="skeleton absolute inset-0" aria-hidden />}
          {failed ? (
            <span className="absolute inset-0 grid place-items-center text-xs text-paper/50">
              Thumbnail still processing
            </span>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.thumbnailUrl}
              alt=""
              loading="lazy"
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className={`size-full object-cover transition duration-700 group-hover:scale-105 ${
                loaded ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
          <span className="absolute inset-0 bg-ink/10 transition group-hover:bg-ink/35" aria-hidden />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-14 place-items-center rounded-full bg-paper/90 text-ink shadow-lg transition duration-300 group-hover:scale-110 group-hover:bg-accent group-hover:text-paper">
              <Play className="ml-0.5 size-6" fill="currentColor" aria-hidden />
            </span>
          </span>
          {duration && (
            <span className="absolute bottom-3 right-3 rounded-md bg-ink/80 px-2 py-0.5 font-mono text-xs text-paper">
              {duration}
            </span>
          )}
        </span>
        <span className="mt-3 block line-clamp-2 text-sm font-medium text-ink">{item.title}</span>
      </button>
    </li>
  );
}

export default function VideoGallery() {
  const { items, status, error, loadMore, hasMore, loadingMore, retry } = useDriveList(
    "/api/portfolio/videos",
    18,
  );
  const [index, setIndex] = useState<number | null>(null);

  if (status === "loading") {
    return (
      <div
        className="gallery-scroll"
        role="region"
        aria-busy="true"
        aria-label="Loading videos"
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <div className="skeleton aspect-video rounded-2xl" />
              <div className="skeleton mt-3 h-4 w-2/3 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (status === "error") {
    return (
      <GalleryError
        code={error?.error}
        folderUrl={driveFolders.videos}
        folderLabel="Video Creation"
        onRetry={retry}
      />
    );
  }
  if (items.length === 0) {
    return <GalleryEmpty label="videos" folderUrl={driveFolders.videos} />;
  }

  return (
    <>
      <div className="gallery-scroll" role="region" aria-label="Video Creation gallery">
        <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <VideoCard key={item.id} item={item} onOpen={() => setIndex(i)} />
          ))}
        </ul>

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button type="button" onClick={loadMore} disabled={loadingMore} className="btn-ghost">
              {loadingMore && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {loadingMore ? "Loading…" : "Load more videos"}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {index !== null && (
          <VideoPlayer
            key="video-player"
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
