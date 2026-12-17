import { experience } from "@/config/portfolio";
import Reveal from "@/components/Reveal";

export default function Experience() {
  return (
    <section id="experience" className="border-t border-line bg-paper-2/50 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow">Experience</p>
          <h2 className="section-title">Where I&apos;ve worked.</h2>
        </Reveal>

        <ol className="relative mt-14 space-y-10 border-l border-line pl-8 sm:pl-12">
          {experience.map((job, i) => (
            <li key={`${job.company}-${job.role}`} className="relative">
              <span
                aria-hidden
                className={`absolute -left-[2.45rem] top-2 size-3 rounded-full ring-4 ring-paper sm:-left-[3.45rem] ${
                  i === 0 ? "bg-accent" : "bg-mute"
                }`}
              />
              <Reveal delay={i * 0.06}>
                <div className="rounded-2xl border border-line bg-paper p-6 transition hover:shadow-[0_20px_50px_-30px_rgba(21,22,26,0.4)] sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3 className="text-xl font-semibold tracking-tight text-ink">{job.role}</h3>
                    {job.period ? <p className="font-mono text-xs uppercase tracking-widest text-mute">{job.period}</p> : null}
                  </div>
                  <p className="mt-1 text-accent">
                    {job.company}
                    {job.type ? <span className="text-mute"> · {job.type}</span> : null}
                  </p>
                  {job.highlights.length > 0 && (
                    <ul className="mt-5 space-y-2 text-ink-2">
                      {job.highlights.map((h) => (
                        <li key={h} className="flex gap-3">
                          <span aria-hidden className="mt-2.5 size-1 shrink-0 rounded-full bg-accent" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
