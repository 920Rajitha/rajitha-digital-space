import { Award, GraduationCap } from "lucide-react";
import { certifications, education } from "@/config/portfolio";
import Reveal from "@/components/Reveal";

export default function Education() {
  return (
    <section id="education" className="border-t border-line bg-paper-2/50 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow">Education &amp; Certifications</p>
          <h2 className="section-title">Always learning.</h2>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <article className="h-full rounded-2xl bg-ink p-8 text-paper">
              <GraduationCap className="size-8 text-accent-soft" strokeWidth={1.4} aria-hidden />
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">{education.degree}</h3>
              <p className="mt-2 text-paper/80">{education.institution}</p>
              <p className="mt-6 font-mono text-xs uppercase tracking-widest text-accent-soft">{education.period}</p>
            </article>
          </Reveal>

          <Reveal delay={0.1}>
            <ul className="grid gap-3">
              {certifications.map((c) => (
                <li key={c} className="flex items-start gap-4 rounded-2xl border border-line bg-paper p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                    <Award className="size-5" aria-hidden />
                  </span>
                  <span className="pt-2 text-sm font-medium text-ink">{c}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
