import { ExternalLink, Github } from "lucide-react";
import { projects } from "@/config/portfolio";
import Reveal from "@/components/Reveal";

export default function Projects() {
  return (
    <section id="projects" className="border-t border-line py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow">Projects</p>
          <h2 className="section-title">Things I&apos;ve built.</h2>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {projects.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08}>
              <article className="flex h-full flex-col rounded-2xl border border-line bg-paper p-8 transition hover:-translate-y-1 hover:shadow-[0_24px_60px_-34px_rgba(21,22,26,0.45)]">
                <p className="font-mono text-xs text-mute">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-2xl font-semibold leading-snug tracking-tight text-ink">{p.title}</h3>
                <p className="mt-3 text-ink-2">{p.description}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <li key={s} className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent-2">
                      {s}
                    </li>
                  ))}
                </ul>
                {(p.repoUrl || p.liveUrl) && (
                  <div className="mt-8 flex flex-wrap gap-3 pt-2">
                    {p.repoUrl && (
                      <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-4 !py-2">
                        <Github className="size-4" aria-hidden /> Source
                      </a>
                    )}
                    {p.liveUrl && (
                      <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary !px-4 !py-2">
                        Live <ExternalLink className="size-4" aria-hidden />
                      </a>
                    )}
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
