"use client";

import { useState } from "react";
import { Phone, Menu, X } from "lucide-react";
import type { DemoBusiness } from "@/lib/types";
import { telHref } from "./utils";

const NAV_LINKS = [
  { label: "Services", href: "#services" },
  { label: "About", href: "#about" },
  { label: "Areas", href: "#areas" },
  { label: "FAQ", href: "#faq" },
];

function initials(name: string): string {
  const words = name.replace(/pty ltd|pty\.? ltd\.?|llc|inc\.?/gi, "").trim().split(/\s+/);
  return words
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function Header({ business, bare }: { business: DemoBusiness; bare?: boolean }) {
  const [open, setOpen] = useState(false);
  const navLinks = business.review_count > 0
    ? [NAV_LINKS[0], NAV_LINKS[1], { label: "Reviews", href: "#reviews" }, ...NAV_LINKS.slice(2)]
    : NAV_LINKS;

  return (
    <header
      className={`sticky z-40 w-full border-b border-neutral-100 bg-white/90 backdrop-blur ${
        bare ? "top-0" : "top-[41px] sm:top-[37px]"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <a href="#top" className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white"
            style={{ backgroundColor: "var(--brand)" }}
          >
            {initials(business.name)}
          </span>
          <span className="text-sm font-bold leading-tight text-neutral-900 sm:text-base">
            {business.name}
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-neutral-600 transition hover:text-neutral-950"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={telHref(business.phone)}
            className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 sm:inline-flex"
            style={{ backgroundColor: "var(--brand)" }}
          >
            <Phone className="h-4 w-4" />
            {business.phone}
          </a>
          <a
            href={telHref(business.phone)}
            className="inline-flex items-center justify-center rounded-full p-2.5 text-white shadow-sm sm:hidden"
            style={{ backgroundColor: "var(--brand)" }}
            aria-label={`Call ${business.name}`}
          >
            <Phone className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-full p-2.5 text-neutral-700 md:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-neutral-100 bg-white px-4 py-3 md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
