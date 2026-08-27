"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { DemoCopy } from "@/lib/types";
import { AnimatedSection } from "@/components/AnimatedSection";

export function Faq({ copy }: { copy: DemoCopy }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!copy.faq?.length) return null;

  return (
    <AnimatedSection id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:py-28">
      <div className="text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
          Frequently asked questions
        </h2>
      </div>

      <div className="mt-10 divide-y divide-neutral-200 rounded-2xl border border-neutral-100 bg-white shadow-card">
        {copy.faq.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                aria-expanded={isOpen}
              >
                <span className="font-semibold text-neutral-950">
                  {item.q}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-neutral-400 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm leading-relaxed text-neutral-600">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AnimatedSection>
  );
}
