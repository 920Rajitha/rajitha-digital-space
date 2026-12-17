"use client";

import { useState } from "react";
import { AlertCircle, Globe, Loader2, MapPin, Phone } from "lucide-react";
import { profile, socialLinks } from "@/config/portfolio";
import SocialIcon from "@/components/SocialIcon";
import Reveal from "@/components/Reveal";
import WhatsAppIcon from "@/components/WhatsAppIcon";

type Fields = "name" | "email" | "subject" | "message";
type Errors = Partial<Record<Fields, string>>;
type Status = "idle" | "opening" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WHATSAPP_NUMBER = "94750979908";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

function validate(v: Record<Fields, string>): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  else if (v.name.trim().length > 100) e.name = "Name must be 100 characters or fewer.";
  if (v.email.trim().length > 254 || !EMAIL_RE.test(v.email.trim())) {
    e.email = "Please enter a valid email address.";
  }
  if (v.subject.trim().length < 3) e.subject = "Please add a subject.";
  else if (v.subject.trim().length > 150) e.subject = "Subject must be 150 characters or fewer.";
  if (v.message.trim().length < 10) e.message = "Message should be at least 10 characters.";
  else if (v.message.trim().length > 5000) e.message = "Message must be 5000 characters or fewer.";
  return e;
}

const inputCls =
  "mt-2 w-full rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink outline-none transition placeholder:text-mute/70 focus:border-accent focus:ring-4 focus:ring-accent/15 aria-[invalid=true]:border-red-500";

export default function Contact() {
  const [values, setValues] = useState<Record<Fields, string>>({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");

  const set = (k: Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "opening") return;
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      setStatus("idle");
      setFeedback("");
      setWhatsappUrl("");
      return;
    }

    const message = [
      `Visitor's Name: ${values.name.trim()}`,
      `Visitor's Email: ${values.email.trim()}`,
      `Subject: ${values.subject.trim()}`,
      "",
      "Full Message:",
      values.message.trim(),
    ].join("\n");
    const url = `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
    setWhatsappUrl(url);
    setStatus("opening");
    setFeedback("Opening WhatsApp…");

    try {
      window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => {
        setStatus("idle");
        setFeedback(
          "WhatsApp should open in a new tab or app. Press Send in WhatsApp to send your message. If it did not open, use the link below.",
        );
      }, 700);
    } catch {
      setStatus("error");
      setFeedback("Could not open WhatsApp. Use the link below, then press Send in WhatsApp.");
    }
  }

  const socials = socialLinks.filter((s) => s.href && s.icon !== "globe");

  return (
    <section id="contact" className="border-t border-line py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <p className="eyebrow">Contact</p>
          <h2 className="section-title">Let&apos;s work together.</h2>
          <p className="mt-5 max-w-md text-ink-2">
            Open to digital marketing, content, design and software opportunities. Send a message or reach out
            directly.
          </p>
          <ul className="mt-9 space-y-5 text-sm">
            <li className="flex items-center gap-4">
              <span className="grid size-10 place-items-center rounded-full bg-accent-soft text-accent">
                <WhatsAppIcon className="size-4" />
              </span>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink hover:text-accent"
              >
                +94 75 097 9908
              </a>
            </li>
            <li className="flex items-center gap-4">
              <span className="grid size-10 place-items-center rounded-full bg-accent-soft text-accent">
                <Phone className="size-4" aria-hidden />
              </span>
              <a href={`tel:${profile.phone}`} className="text-ink hover:text-accent">
                {profile.phone}
              </a>
            </li>
            <li className="flex items-center gap-4">
              <span className="grid size-10 place-items-center rounded-full bg-accent-soft text-accent">
                <Globe className="size-4" aria-hidden />
              </span>
              <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-ink hover:text-accent">
                {profile.website.replace(/^https?:\/\//, "")}
              </a>
            </li>
            <li className="flex items-center gap-4">
              <span className="grid size-10 place-items-center rounded-full bg-accent-soft text-accent">
                <MapPin className="size-4" aria-hidden />
              </span>
              <span className="text-ink">{profile.location}</span>
            </li>
          </ul>
          {socials.length > 0 && (
            <div className="mt-8 flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="rounded-full border border-line p-3 text-ink transition hover:border-ink hover:bg-ink hover:text-paper"
                >
                  <SocialIcon icon={s.icon} className="size-4" />
                </a>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={onSubmit} noValidate className="rounded-3xl border border-line bg-paper p-6 sm:p-9">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="text-sm font-medium text-ink">Full Name</label>
                <input
                  id="c-name"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={values.name}
                  onChange={set("name")}
                  disabled={status === "opening"}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "c-name-err" : undefined}
                  className={inputCls}
                  placeholder="Your full name"
                />
                {errors.name && <p id="c-name-err" className="mt-1.5 text-xs text-red-600">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="c-email" className="text-sm font-medium text-ink">Email Address</label>
                <input
                  id="c-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={values.email}
                  onChange={set("email")}
                  disabled={status === "opening"}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "c-email-err" : undefined}
                  className={inputCls}
                  placeholder="you@example.com"
                />
                {errors.email && <p id="c-email-err" className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
              </div>
            </div>
            <div className="mt-5">
              <label htmlFor="c-subject" className="text-sm font-medium text-ink">Subject</label>
              <input
                id="c-subject"
                name="subject"
                required
                maxLength={150}
                value={values.subject}
                onChange={set("subject")}
                disabled={status === "opening"}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? "c-subject-err" : undefined}
                className={inputCls}
                placeholder="What's this about?"
              />
              {errors.subject && <p id="c-subject-err" className="mt-1.5 text-xs text-red-600">{errors.subject}</p>}
            </div>
            <div className="mt-5">
              <label htmlFor="c-message" className="text-sm font-medium text-ink">Message</label>
              <textarea
                id="c-message"
                name="message"
                rows={6}
                required
                maxLength={5000}
                value={values.message}
                onChange={set("message")}
                disabled={status === "opening"}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "c-message-err" : undefined}
                className={`${inputCls} resize-y`}
                placeholder="Tell me about your project or opportunity…"
              />
              {errors.message && <p id="c-message-err" className="mt-1.5 text-xs text-red-600">{errors.message}</p>}
            </div>

            {/* Honeypot — hidden from people, tempting to bots */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="c-website">Website</label>
              <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button type="submit" disabled={status === "opening"} className="btn-primary">
                {status === "opening" ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <WhatsAppIcon className="size-4" />
                )}
                {status === "opening" ? "Opening WhatsApp…" : "Send message"}
              </button>
              <div className="min-w-0 flex-1">
                <p
                  role="status"
                  aria-live="polite"
                  className={`flex items-start gap-2 text-sm ${status === "error" ? "text-red-700" : "text-accent-2"}`}
                >
                  {status === "error" && <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />}
                  {feedback}
                </p>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex text-sm font-medium text-accent underline underline-offset-2 hover:text-accent-2"
                  >
                    Open WhatsApp chat
                  </a>
                )}
              </div>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
