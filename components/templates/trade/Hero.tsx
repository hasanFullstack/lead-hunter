"use client";

import { motion } from "framer-motion";
import { Phone, Star } from "lucide-react";
import type { DemoBusiness, DemoCopy } from "@/lib/types";
import { telHref } from "./utils";

export function Hero({
  business,
  copy,
}: {
  business: DemoBusiness;
  copy: DemoCopy;
}) {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-neutral-950"
    >
      <DecorativePattern />

      <div className="relative mx-auto flex max-w-6xl flex-col items-start px-4 py-20 sm:py-28">
        {business.review_count > 0 && (
          <motion.a
            href={business.maps_url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20"
          >
            <Star
              className="h-4 w-4 fill-current"
              style={{ color: "var(--accent)" }}
            />
            {business.rating.toFixed(1)} · {business.review_count} Google reviews
          </motion.a>
        )}

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="mb-3 text-sm font-semibold uppercase tracking-wide"
          style={{ color: "var(--accent)" }}
        >
          {copy.tagline}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl"
        >
          {copy.hero_headline}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-6 max-w-xl text-lg text-neutral-300"
        >
          {copy.hero_sub}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-9 flex flex-wrap items-center gap-4"
        >
          <a
            href={telHref(business.phone)}
            className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-semibold text-neutral-950 shadow-lg transition hover:brightness-105"
            style={{ backgroundColor: "var(--accent)" }}
          >
            <Phone className="h-5 w-5" />
            {copy.cta_primary}
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
          >
            Get a quote
          </a>
        </motion.div>
      </div>
    </section>
  );
}

function DecorativePattern() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: "var(--brand)" }}
      />
      <div
        className="absolute -bottom-32 right-0 h-96 w-96 rounded-full opacity-10 blur-3xl animate-pulse-slow"
        style={{ backgroundColor: "var(--accent)" }}
      />
      <svg
        className="absolute right-0 top-0 hidden h-full w-1/2 opacity-[0.15] lg:block"
        viewBox="0 0 400 600"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect x="40" y="60" width="120" height="120" rx="24" stroke="white" strokeWidth="2" />
        <circle cx="300" cy="140" r="70" stroke="var(--accent)" strokeWidth="2" />
        <rect x="220" y="320" width="160" height="160" rx="32" stroke="white" strokeWidth="2" transform="rotate(12 300 400)" />
        <path d="M40 420 L140 500 L40 580 Z" stroke="var(--accent)" strokeWidth="2" fill="none" />
        <circle cx="120" cy="260" r="4" fill="white" />
        <circle cx="200" cy="220" r="4" fill="white" />
        <circle cx="160" cy="340" r="4" fill="var(--accent)" />
      </svg>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
    </div>
  );
}
