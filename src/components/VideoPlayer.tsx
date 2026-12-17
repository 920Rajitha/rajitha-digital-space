"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { DriveItem } from "@/types/portfolio";
import { formatClock } from "@/lib/utils";
import { useModal } from "@/lib/useModal";

interface Props {
  items: DriveItem[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}

const RATES = [0.5, 1, 1.25, 1.5, 2];

export default function VideoPlayer({ items, index, onIndexChange, onClose }: Props) {
  const dialogRef = useModal<HTMLDivElement>();
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const item = items[index];
  const [mode, setMode] = useState<"native" | "iframe">("native");
  const [ready, setReady] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [fullscreenError, setFullscreenError] = useState<string>();

  // Reset when switching videos. Playback never starts automatically.
  useEffect(() => {
    setMode("native");
    setReady(false);
    setBuffering(false);
    setPlaying(false);
    setTime(0);
    setDuration(0);
    setRate(1);
    setPreviewFailed(false);
  }, [item.id]);

  const close = useCallback(() => {
    videoRef.current?.pause();
    if (iframeRef.current) iframeRef.current.src = "about:blank";
    onClose();
  }, [onClose]);

  const go = useCallback(
    (dir: -1 | 1) => {
      const next = index + dir;
      if (next >= 0 && next < items.length) onIndexChange(next);
    },
    [index, items.length, onIndexChange],
  );

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play().catch(() => {
        setPreviewFailed(false);
        setMode("iframe");
      });
    }
    else v.pause();
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : el.requestFullscreen?.();
    if (!request) {
      setFullscreenError("Fullscreen isn't available in this browser.");
      return;
    }
    void request
      .then(() => setFullscreenError(undefined))
      .catch(() => setFullscreenError("Fullscreen couldn't be started."));
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) close();
      else if (mode === "native") {
        const v = videoRef.current;
        if (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON") {
          e.preventDefault();
          togglePlay();
        } else if (e.key === "ArrowRight" && e.shiftKey) go(1);
        else if (e.key === "ArrowLeft" && e.shiftKey) go(-1);
        else if (e.key === "ArrowRight" && v) v.currentTime = Math.min(v.duration || 0, v.currentTime + 5);
        else if (e.key === "ArrowLeft" && v) v.currentTime = Math.max(0, v.currentTime - 5);
        else if (e.key.toLowerCase() === "f") toggleFullscreen();
        else if (e.key.toLowerCase() === "m") setMuted((m) => !m);
      } else {
        if (e.key === "ArrowRight" && e.shiftKey) go(1);
        else if (e.key === "ArrowLeft" && e.shiftKey) go(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go, mode, togglePlay, toggleFullscreen]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = volume;
    v.muted = muted;
  }, [volume, muted, item.id]);

  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Video: ${item.title}`}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col bg-ink/95 text-paper outline-none backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <header className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{item.title}</p>
          <p className="font-mono text-xs text-paper/60">
            {index + 1} / {items.length}
          </p>
        </div>
        <button type="button" onClick={close} aria-label="Close video" className="rounded-full p-2.5 hover:bg-paper/10">
          <X className="size-6" />
        </button>
      </header>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
        {index > 0 && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous video"
            className="absolute left-2 z-10 rounded-full bg-ink/60 p-3 backdrop-blur hover:bg-paper/20 sm:left-5"
          >
            <ChevronLeft className="size-6" />
          </button>
        )}
        {index < items.length - 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next video"
            className="absolute right-2 z-10 rounded-full bg-ink/60 p-3 backdrop-blur hover:bg-paper/20 sm:right-5"
          >
            <ChevronRight className="size-6" />
          </button>
        )}

        <div ref={stageRef} className="relative w-full max-w-5xl overflow-hidden rounded-xl bg-black">
          {mode === "native" ? (
            <div className="relative aspect-video w-full">
              <video
                key={item.id}
                ref={videoRef}
                src={item.streamUrl}
                poster={item.thumbnailUrl.replace("w=640", "w=1280")}
                preload="metadata"
                playsInline
                onClick={togglePlay}
                onLoadedMetadata={(e) => {
                  setDuration(e.currentTarget.duration);
                  setReady(true);
                }}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
                onWaiting={() => setBuffering(true)}
                onPlaying={() => setBuffering(false)}
                onCanPlay={() => setBuffering(false)}
                onError={() => {
                  setPreviewFailed(false);
                  setMode("iframe");
                }}
                className="size-full bg-black object-contain"
              />
              {(!ready || buffering) && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <Loader2 className="size-9 animate-spin text-paper/80" aria-label="Loading video" />
                </div>
              )}
              {ready && !playing && !buffering && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Play"
                  className="absolute inset-0 grid place-items-center"
                >
                  <span className="grid size-20 place-items-center rounded-full bg-paper/90 text-ink shadow-xl transition hover:scale-105 hover:bg-accent hover:text-paper">
                    <Play className="ml-1 size-8" fill="currentColor" />
                  </span>
                </button>
              )}

              {/* Controls */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pb-3 pt-10 sm:px-5">
                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  step={0.1}
                  value={time}
                  disabled={!ready}
                  aria-label="Seek"
                  onChange={(e) => {
                    const t = Number(e.target.value);
                    if (videoRef.current) videoRef.current.currentTime = t;
                    setTime(t);
                  }}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-[#0d7a5f]"
                  style={{
                    background: `linear-gradient(to right, #0d7a5f ${pct}%, rgba(255,255,255,0.25) ${pct}%)`,
                  }}
                />
                <div className="mt-2 flex items-center gap-1 sm:gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    disabled={!ready}
                    aria-label={playing ? "Pause" : "Play"}
                    className="rounded-full p-2 hover:bg-paper/15 disabled:opacity-40"
                  >
                    {playing ? <Pause className="size-5" fill="currentColor" /> : <Play className="size-5" fill="currentColor" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted || volume === 0 ? "Unmute" : "Mute"}
                    className="rounded-full p-2 hover:bg-paper/15"
                  >
                    {muted || volume === 0 ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={muted ? 0 : volume}
                    aria-label="Volume"
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setVolume(v);
                      setMuted(v === 0);
                    }}
                    className="hidden h-1 w-20 cursor-pointer accent-[#0d7a5f] sm:block"
                  />
                  <span className="ml-2 font-mono text-xs tabular-nums text-paper/80">
                    {formatClock(time)} / {formatClock(duration)}
                  </span>
                  <div className="ml-auto flex items-center gap-1">
                    <label className="sr-only" htmlFor="rate">
                      Playback speed
                    </label>
                    <select
                      id="rate"
                      value={rate}
                      onChange={(e) => {
                        const r = Number(e.target.value);
                        setRate(r);
                        if (videoRef.current) videoRef.current.playbackRate = r;
                      }}
                      className="rounded-md bg-paper/10 px-2 py-1 font-mono text-xs text-paper outline-none hover:bg-paper/20"
                    >
                      {RATES.map((r) => (
                        <option key={r} value={r} className="text-ink">
                          {r}×
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                      className="rounded-full p-2 hover:bg-paper/15"
                    >
                      {isFullscreen ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="aspect-video w-full">
              <iframe
                key={item.id}
                ref={iframeRef}
                src={item.previewUrl}
                title={item.title}
                onError={() => setPreviewFailed(true)}
                allow="autoplay; fullscreen"
                allowFullScreen
                className="size-full border-0"
              />
              {previewFailed && (
                <p role="alert" className="absolute inset-x-0 bottom-0 bg-black/80 p-4 text-center text-sm text-paper">
                  Google Drive could not load this embedded video. Check that the file is shared with
                  anyone who has the link, or use the optional Drive preview link below.
                </p>
              )}
            </div>
          )}
          {isFullscreen && (
            <button
              type="button"
              onClick={close}
              aria-label="Close fullscreen player"
              className="absolute right-3 top-3 z-20 rounded-full bg-ink/70 p-2.5 text-paper backdrop-blur hover:bg-paper/20"
            >
              <X className="size-5" />
            </button>
          )}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-3 text-xs text-paper/60">
        {mode === "iframe" ? (
          <>
            <span>
              Direct playback is unavailable; this is Google Drive&apos;s embedded player. Its playback
              depends on the file&apos;s sharing permissions.
            </span>
            <a
              href={item.previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline hover:text-paper"
            >
              Open in Drive <ExternalLink className="size-3" />
            </a>
          </>
        ) : (
          <>
            <span className="font-mono uppercase tracking-widest text-paper/40">
              space play · ←/→ seek · shift+←/→ prev/next · f fullscreen · esc close
            </span>
            {fullscreenError && <span role="status">{fullscreenError}</span>}
          </>
        )}
      </footer>
    </motion.div>
  );
}
