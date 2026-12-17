"use client";

import { useState } from "react";
import { AlertCircle, Check, Download, Loader2 } from "lucide-react";
import { profile } from "@/config/portfolio";

type State = "idle" | "loading" | "done" | "error";

export default function DownloadCvButton({
  className = "btn-ghost",
  label = "Download My CV",
}: {
  className?: string;
  label?: string;
}) {
  const [state, setState] = useState<State>("idle");

  async function handleClick() {
    if (state === "loading") return;
    setState("loading");
    try {
      const res = await fetch(profile.cvPath, { cache: "no-store" });
      const type = res.headers.get("content-type") ?? "";
      if (!res.ok || !type.includes("pdf")) throw new Error("CV not found");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = profile.cvFileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setState("done");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 3500);
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button type="button" onClick={handleClick} disabled={state === "loading"} className={className}>
        {state === "loading" ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : state === "done" ? (
          <Check className="size-4" aria-hidden />
        ) : state === "error" ? (
          <AlertCircle className="size-4" aria-hidden />
        ) : (
          <Download className="size-4" aria-hidden />
        )}
        {state === "loading" ? "Preparing…" : state === "done" ? "Downloaded" : label}
      </button>
      <span role="status" aria-live="polite" className="min-h-4 text-xs text-red-700">
        {state === "error" ? (
          <>
            CV file unavailable.{" "}
            <a className="underline" href={`mailto:${profile.email}?subject=CV%20request`}>
              Email me for a copy
            </a>
          </>
        ) : null}
      </span>
    </span>
  );
}
