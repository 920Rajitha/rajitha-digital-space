"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Loader2, X, ZoomIn, ZoomOut } from "lucide-react";
import type { DriveItem } from "@/types/portfolio";
import { useModal } from "@/lib/useModal";

interface Props {
  items: DriveItem[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

export default function ImageLightbox({ items, index, onIndexChange, onClose }: Props) {
  const dialogRef = useModal<HTMLDivElement>();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const touchStart = useRef<number | null>(null);

  const item = items[index];
  const hasPrev = index > 0;
  const hasNext = index < items.length - 1;

  const go = useCallback(
    (dir: -1 | 1) => {
      const next = index + dir;
      if (next < 0 || next >= items.length) return;
      onIndexChange(next);
    },
    [index, items.length, onIndexChange],
  );

  // Reset per-image state when navigating
  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    setZoom(1);
  }, [item.id]);

  // Preload neighbours for instant next/prev
  useEffect(() => {
    [items[index - 1], items[index + 1]].forEach((n) => {
      if (n?.fullUrl) {
        const img = new Image();
        img.src = n.fullUrl;
      }
    });
  }, [index, items]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(MAX_ZOOM, z + 0.5));
      else if (e.key === "-") setZoom((z) => Math.max(MIN_ZOOM, z - 0.5));
      else if (e.key === "0") setZoom(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  const zoomed = zoom > 1;

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} — image ${index + 1} of ${items.length}`}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col bg-ink/95 text-paper outline-none backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStart.current === null || zoomed) return;
        const dx = e.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(dx) > 60) go(dx > 0 ? -1 : 1);
        touchStart.current = null;
      }}
    >
      <header className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{item.title}</p>
          <p className="font-mono text-xs text-paper/60">
            {index + 1} / {items.length}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - 0.5))}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="rounded-full p-2.5 hover:bg-paper/10 disabled:opacity-30"
          >
            <ZoomOut className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + 0.5))}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="rounded-full p-2.5 hover:bg-paper/10 disabled:opacity-30"
          >
            <ZoomIn className="size-5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close viewer"
            className="ml-1 rounded-full p-2.5 hover:bg-paper/10"
          >
            <X className="size-6" />
          </button>
        </div>
      </header>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        {hasPrev && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous image"
            className="absolute left-2 z-10 rounded-full bg-ink/60 p-3 backdrop-blur hover:bg-paper/20 sm:left-5"
          >
            <ChevronLeft className="size-6" />
          </button>
        )}
        {hasNext && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next image"
            className="absolute right-2 z-10 rounded-full bg-ink/60 p-3 backdrop-blur hover:bg-paper/20 sm:right-5"
          >
            <ChevronRight className="size-6" />
          </button>
        )}

        {!loaded && !failed && (
          <Loader2 className="absolute size-8 animate-spin text-paper/70" aria-label="Loading image" />
        )}
        {failed && <p className="absolute text-sm text-paper/70">This image could not be loaded.</p>}

        <div
          className={`flex size-full ${zoomed ? "overflow-auto" : "items-center justify-center overflow-hidden"}`}
          onClick={(e) => !zoomed && e.target === e.currentTarget && onClose()}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={item.id}
            src={item.fullUrl}
            alt={item.title}
            draggable={false}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
            style={
              zoomed
                ? { width: `${zoom * 100}%`, maxWidth: "none", margin: "auto", cursor: "zoom-out" }
                : { maxWidth: "100%", maxHeight: "100%", cursor: "zoom-in" }
            }
            className={`select-none object-contain px-2 transition-opacity duration-300 sm:px-16 ${
              loaded ? "opacity-100" : "opacity-0"
            } ${failed ? "hidden" : ""}`}
          />
        </div>
      </div>

      <footer className="px-4 py-3 text-center font-mono text-[11px] uppercase tracking-widest text-paper/40">
        ← → navigate · +/− zoom · esc close
      </footer>
    </motion.div>
  );
}
