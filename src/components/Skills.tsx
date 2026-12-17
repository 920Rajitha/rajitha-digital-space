import { Code2, Megaphone, Palette, type LucideIcon } from "lucide-react";
import { skillGroups } from "@/config/portfolio";
import Reveal from "@/components/Reveal";

const ICONS: Record<string, LucideIcon> = { megaphone: Megaphone, palette: Palette, code: Code2 };

export default function Skills() {
  return (
    <section id="skills" className="border-t border-line py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow">Skills</p>
          <h2 className="section-title">What I bring to a team.</h2>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {skillGroups.map((group, i) => {
            const Icon = ICONS[group.icon];
            return (
              <Reveal key={group.title} delay={i * 0.08}>
                <article className="h-full rounded-2xl border border-line bg-paper p-7">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-xl bg-ink text-paper">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="text-lg font-semibold text-ink">{group.title}</h3>
                  </div>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {group.skills.map((s) => (
                      <li
                        key={s}
                        className="rounded-full border border-line bg-paper-2/60 px-3.5 py-1.5 text-sm text-ink-2 transition hover:border-accent hover:bg-accent-soft hover:text-accent-2"
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
