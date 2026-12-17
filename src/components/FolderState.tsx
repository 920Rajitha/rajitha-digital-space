"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, ExternalLink, FolderOpen, Loader2, RefreshCw } from "lucide-react";
import type { DriveErrorCode } from "@/types/portfolio";

const COPY: Record<DriveErrorCode, { title: string; body: string }> = {
  NOT_CONFIGURED: {
    title: "Google Drive preview unavailable",
    body: "The public folder preview could not be loaded. Check its sharing settings or open it directly in Drive.",
  },
  FOLDER_NOT_FOUND: {
    title: "Folder not found",
    body: "Drive couldn't find this folder. Check the folder ID in the environment settings.",
  },
  PERMISSION_DENIED: {
    title: "Drive access denied",
    body: "The folder must be shared with “Anyone with the link”, or a service account must be configured.",
  },
  QUOTA_EXCEEDED: {
    title: "Drive is rate-limiting requests",
    body: "Too many requests right now. Please try again in a few minutes.",
  },
  UPSTREAM_ERROR: {
    title: "Google Drive is having trouble",
    body: "Drive returned an unexpected error. Please try again shortly.",
  },
  NETWORK_ERROR: {
    title: "Connection problem",
    body: "Couldn't reach the server. Check your connection and try again.",
  },
};

export function GalleryError({
  code,
  folderUrl,
  folderLabel,
  onRetry,
}: {
  code?: DriveErrorCode;
  folderUrl: string;
  folderLabel: string;
  onRetry: () => void;
}) {
  if (code === "NOT_CONFIGURED") {
    return <DriveFolderPreview folderUrl={folderUrl} folderLabel={folderLabel} />;
  }

  const copy = COPY[code ?? "UPSTREAM_ERROR"];
  return (
    <div role="alert" className="rounded-2xl border border-dashed border-line bg-paper p-10 text-center">
      <AlertTriangle className="mx-auto size-8 text-mute" strokeWidth={1.4} aria-hidden />
      <h3 className="mt-4 text-lg font-semibold text-ink">{copy.title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-2">{copy.body}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={onRetry} className="btn-ghost">
          <RefreshCw className="size-4" aria-hidden /> Try again
        </button>
        <a href={folderUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
          Open folder in Drive <ExternalLink className="size-4" aria-hidden />
        </a>
      </div>
    </div>
  );
}

function DriveFolderPreview({
  folderUrl,
  folderLabel,
}: {
  folderUrl: string;
  folderLabel: string;
}) {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    setStatus("loading");
    const timeout = window.setTimeout(() => setStatus("error"), 20000);
    return () => window.clearTimeout(timeout);
  }, [attempt]);

  const folderId = new URL(folderUrl).pathname.match(/\/folders\/([^/]+)/)?.[1];
  const embedUrl = folderId
    ? `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#grid`
    : folderUrl;

  return (
    <div>
      <div className="relative min-h-[420px] overflow-hidden rounded-2xl border border-line bg-paper sm:min-h-[560px]">
        <iframe
          key={attempt}
          src={embedUrl}
          title={`${folderLabel} Google Drive folder`}
          loading="eager"
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("error")}
          className="absolute inset-0 size-full border-0"
        />
        {status === "loading" && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-paper/90" aria-live="polite">
            <span className="inline-flex items-center gap-2 text-sm text-ink-2">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Loading {folderLabel} from Google Drive…
            </span>
          </div>
        )}
        {status === "error" && (
          <div role="alert" className="absolute inset-0 grid place-items-center bg-paper p-6 text-center">
            <div>
              <AlertTriangle className="mx-auto size-8 text-mute" strokeWidth={1.4} aria-hidden />
              <h3 className="mt-4 text-lg font-semibold text-ink">Couldn&apos;t load the folder preview</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-2">
                Google Drive may be unavailable, or this folder may not be shared publicly.
              </p>
              <button
                type="button"
                onClick={() => setAttempt((value) => value + 1)}
                className="btn-ghost mt-5"
              >
                <RefreshCw className="size-4" aria-hidden /> Retry preview
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-ink-2">
          If files are not visible, the folder owner must set Google Drive sharing to{" "}
          <strong className="font-medium text-ink">Anyone with the link · Viewer</strong>
          {folderLabel === "Video Creation" &&
            ". Select a video in the folder to open its Google Drive preview and player."}
        </p>
        <a href={folderUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
          Open folder in Drive <ExternalLink className="size-4" aria-hidden />
        </a>
      </div>
    </div>
  );
}

export function GalleryEmpty({ label, folderUrl }: { label: string; folderUrl: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-paper p-10 text-center">
      <FolderOpen className="mx-auto size-8 text-mute" strokeWidth={1.4} aria-hidden />
      <h3 className="mt-4 text-lg font-semibold text-ink">No {label} yet</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-2">
        The folder is connected but doesn&apos;t contain any {label} at the top level.
      </p>
      <a href={folderUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-6">
        Open folder in Drive <ExternalLink className="size-4" aria-hidden />
      </a>
    </div>
  );
}
