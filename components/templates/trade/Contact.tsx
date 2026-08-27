"use client";

import { useState } from "react";
import { Phone, MapPin, Clock, CheckCircle2 } from "lucide-react";
import type { DemoBusiness } from "@/lib/types";
import { AnimatedSection } from "@/components/AnimatedSection";
import { telHref } from "./utils";

export function Contact({ business }: { business: DemoBusiness }) {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = () => {
    if (!name || !phone) return;
    setSubmitted(true);
  };

  return (
    <AnimatedSection id="contact" className="bg-neutral-950 py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Get in touch
          </h2>
          <p className="mt-3 max-w-md text-neutral-400">
            Give us a call or send through your details and we&apos;ll get
            back to you fast.
          </p>

          <div className="mt-8 space-y-5">
            <a
              href={telHref(business.phone)}
              className="flex items-center gap-3 text-lg font-bold text-white"
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-full"
                style={{ backgroundColor: "var(--brand)" }}
              >
                <Phone className="h-5 w-5 text-white" />
              </span>
              {business.phone}
            </a>

            <div className="flex items-start gap-3 text-neutral-300">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10">
                <MapPin className="h-5 w-5" />
              </span>
              <span className="pt-2.5 text-sm">{business.address}</span>
            </div>

            {business.hours && business.hours.length > 0 && (
              <div className="flex items-start gap-3 text-neutral-300">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <Clock className="h-5 w-5" />
                </span>
                <ul className="space-y-0.5 pt-2.5 text-sm">
                  {business.hours.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-soft sm:p-8">
          {submitted ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <CheckCircle2
                className="h-12 w-12"
                style={{ color: "var(--brand)" }}
              />
              <p className="mt-4 text-base font-semibold text-neutral-950">
                This is a preview
              </p>
              <p className="mt-1 max-w-xs text-sm text-neutral-500">
                On the live site this would send {business.name} an SMS and
                email.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-neutral-950">
                Request a quote
              </h3>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-neutral-400"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-neutral-400"
                  placeholder="Your phone number"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                  Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  className="w-full resize-none rounded-xl border border-neutral-200 px-4 py-2.5 text-sm outline-none focus:border-neutral-400"
                  placeholder="Tell us what you need"
                />
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full rounded-xl px-6 py-3 text-sm font-semibold text-white transition hover:brightness-105"
                style={{ backgroundColor: "var(--brand)" }}
              >
                Send request
              </button>
            </div>
          )}
        </div>
      </div>
    </AnimatedSection>
  );
}
