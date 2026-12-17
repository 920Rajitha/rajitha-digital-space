"use client";

import { useState } from "react";
import { ImageIcon, Video } from "lucide-react";
import GraphicGallery from "@/components/GraphicGallery";
import VideoGallery from "@/components/VideoGallery";
import Reveal from "@/components/Reveal";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "graphics", label: "Graphic Design", icon: ImageIcon },
  { id: "videos", label: "Video Creation", icon: Video },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function CreativeWorks() {
  const [tab, setTab] = useState<TabId>("graphics");

  return (
    <section id="creative" className="border-t border-line bg-paper-2/50 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">Creative Works</p>
              <h2 className="section-title">Selected design &amp; video.</h2>
            </div>
            <div
              role="tablist"
              aria-label="Creative works"
              className="inline-flex self-start rounded-full border border-line bg-paper p-1"
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  setTab((t) => (t === "graphics" ? "videos" : "graphics"));
                }
              }}
            >
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  id={`tab-${id}`}
                  aria-selected={tab === id}
                  aria-controls={`panel-${id}`}
                  tabIndex={tab === id ? 0 : -1}
                  onClick={() => setTab(id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition",
                    tab === id ? "bg-ink text-paper" : "text-ink-2 hover:text-ink",
                  )}
                >
                  <Icon className="size-4" aria-hidden /> {label}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Galleries are kept strictly separate: only the active one is mounted. */}
        <div className="mt-12" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === "graphics" ? <GraphicGallery /> : <VideoGallery />}
        </div>
      </div>
    </section>
  );
}
