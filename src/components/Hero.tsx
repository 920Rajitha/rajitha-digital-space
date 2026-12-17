"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, MapPin, User } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { profile } from "@/config/portfolio";
import DownloadCvButton from "@/components/DownloadCvButton";

export default function Hero() {
  const [profileImageFailed, setProfileImageFailed] = useState(false);

  return (
    <section id="home" className="relative overflow-hidden pt-28 sm:pt-36">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-10 size-[34rem] rounded-full bg-accent-soft blur-3xl"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 sm:px-8 md:pb-28 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="eyebrow inline-flex items-center gap-2"
          >
            <MapPin className="size-3.5" aria-hidden /> {profile.location} · Open to opportunities
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-5xl font-semibold leading-[1.02] tracking-tight text-ink sm:text-6xl md:text-7xl"
          >
            {profile.heroGreeting}
          </motion.h1>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-2xl text-xl font-medium text-accent sm:text-2xl"
          >
            {profile.heroHeadline}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg"
          >
            {profile.heroDescription}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap items-start gap-3"
          >
            <a href="#creative" className="btn-primary">
              Explore My Work <ArrowDownRight className="size-4" aria-hidden />
            </a>
            <DownloadCvButton />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mx-auto w-full max-w-sm lg:max-w-none"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line bg-paper-2 shadow-[0_30px_80px_-30px_rgba(21,22,26,0.35)]">
            {profile.profileImage && !profileImageFailed ? (
              <Image
                src={profile.profileImage}
                alt={`Portrait of ${profile.name}`}
                fill
                sizes="(min-width: 1280px) 416px, (min-width: 1024px) 38vw, (min-width: 640px) 384px, calc(100vw - 2.5rem)"
                loading="eager"
                fetchPriority="high"
                className="object-cover object-center"
                onError={() => setProfileImageFailed(true)}
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-3 text-mute">
                <User className="size-16" strokeWidth={1.2} aria-hidden />
                <p className="px-6 text-center text-xs">
                  Profile photo unavailable
                  <br />
                  <span className="font-mono">/profile.png</span>
                </p>
              </div>
            )}
          </div>
          <div className="absolute -bottom-5 -left-3 rounded-2xl border border-line bg-paper px-5 py-3 shadow-lg sm:-left-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mute">Tourism marketing</p>
            <p className="text-sm font-medium text-ink">Toddyland Tours · Remote</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
