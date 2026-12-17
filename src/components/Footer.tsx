import Image from "next/image";
import { ArrowUp, ArrowUpRight, Mail, MapPin } from "lucide-react";
import { navItems, profile, socialLinks } from "@/config/portfolio";
import SocialIcon from "@/components/SocialIcon";
import WhatsAppIcon from "@/components/WhatsAppIcon";

const services = [
  "Digital Marketing",
  "Social Media Management",
  "Graphic Design",
  "Video Creation",
  "Web Development",
  "Mobile App Development",
  "Email Marketing",
  "International Business Development",
];

const footerHeadingClass = "font-mono text-[11px] uppercase tracking-[0.18em] text-paper/45";

export default function Footer() {
  const socials = socialLinks.filter((social) => social.href && social.icon !== "mail");

  return (
    <footer className="relative isolate overflow-hidden border-t border-paper/10 bg-ink text-paper">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="footer-glow absolute -left-20 -top-40 size-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="footer-glow absolute -bottom-48 -right-20 size-[28rem] rounded-full bg-accent/10 blur-3xl [animation-delay:-8s]" />
        <div className="absolute inset-0 bg-gradient-to-br from-ink/15 via-ink/70 to-ink" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-14">
        <div className="mb-12 flex flex-col gap-5 rounded-3xl border border-paper/10 bg-paper/5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-soft">Open to opportunities</p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-paper sm:text-2xl">
              Let&apos;s create something meaningful.
            </h2>
          </div>
          <a
            href="#contact"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-medium text-white transition hover:bg-accent-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft"
          >
            Let&apos;s Work Together <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-10 border-b border-paper/10 pb-12 md:grid-cols-2 lg:grid-cols-12">
          <section className="md:col-span-2 lg:col-span-4" aria-labelledby="footer-brand">
            <div className="flex items-center gap-3">
              <Image
                src={profile.profileImage}
                alt={`${profile.name} profile`}
                width={48}
                height={48}
                className="size-12 rounded-2xl border border-paper/15 object-cover"
              />
              <div>
                <h2 id="footer-brand" className="text-base font-semibold tracking-tight text-paper">
                  {profile.name}
                </h2>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/45">
                  Personal portfolio
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm font-medium leading-6 text-paper/80">
              Digital Marketing Executive <span className="text-accent-soft">|</span> Software Engineering Undergraduate
            </p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-paper/55">
              Bringing digital marketing, creative design, web development and technology together to build engaging
              digital experiences.
            </p>
          </section>

          <nav className="lg:col-span-2" aria-label="Footer navigation">
            <h2 className={footerHeadingClass}>Quick Navigation</h2>
            <ul className="mt-4 space-y-2.5">
              {navItems.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="group inline-flex items-center gap-2 text-sm text-paper/65 transition hover:translate-x-1 hover:text-paper"
                  >
                    <span className="size-1 rounded-full bg-accent/70 transition group-hover:bg-accent-soft" aria-hidden />
                    {id === "creative" ? "Gallery" : label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <section className="lg:col-span-2" aria-labelledby="footer-services">
            <h2 id="footer-services" className={footerHeadingClass}>Services &amp; Expertise</h2>
            <ul className="mt-4 space-y-2.5">
              {services.map((service) => (
                <li key={service} className="flex items-start gap-2 text-sm leading-5 text-paper/65">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-accent/70" aria-hidden />
                  {service}
                </li>
              ))}
            </ul>
          </section>

          <section className="lg:col-span-2" aria-labelledby="footer-connect">
            <h2 id="footer-connect" className={footerHeadingClass}>Connect With Me</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  title={social.label}
                  className="rounded-full border border-paper/15 bg-paper/5 p-2.5 text-paper/65 transition duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-accent/15 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
                >
                  <SocialIcon icon={social.icon} className="size-4" />
                </a>
              ))}
              <a
                href="https://wa.me/94750979908"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className="rounded-full border border-paper/15 bg-paper/5 p-2.5 text-paper/65 transition duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-accent/15 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
              >
                <WhatsAppIcon className="size-4" />
              </a>
            </div>
          </section>

          <section className="lg:col-span-2" aria-labelledby="footer-contact">
            <h2 id="footer-contact" className={footerHeadingClass}>Contact Information</h2>
            <ul className="mt-4 space-y-3 text-sm text-paper/65">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-accent-soft" aria-hidden />
                <a href={`mailto:${profile.email}`} className="break-all transition hover:text-paper">
                  {profile.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-accent-soft" />
                <a
                  href="https://wa.me/94750979908"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-paper"
                >
                  +94 75 097 9908
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-accent-soft" aria-hidden />
                <span>{profile.location}</span>
              </li>
            </ul>
          </section>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-xs text-paper/45 sm:flex-row">
          <p>© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
          <a
            href="#home"
            aria-label="Back to top"
            className="inline-flex items-center gap-2 rounded-full border border-paper/15 px-4 py-2 text-paper/70 transition hover:border-paper/40 hover:bg-paper/5 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
          >
            Back to top <ArrowUp className="size-3.5" aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
