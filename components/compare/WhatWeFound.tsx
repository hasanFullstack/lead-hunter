import { X } from "lucide-react";
import { explainReason, parseReasons } from "@/lib/reasons";
import { AnimatedItem, AnimatedSection } from "@/components/AnimatedSection";

export function WhatWeFound({
  reasons,
  score,
}: {
  reasons: string;
  score: number | undefined;
}) {
  const items = parseReasons(reasons);
  if (items.length === 0) return null;

  return (
    <AnimatedSection className="mx-auto max-w-[1100px] px-4 py-16 sm:py-24">
      <h2 className="text-[clamp(1.5rem,3.5vw,2.5rem)] font-extrabold tracking-tight text-neutral-950">
        What we found
      </h2>

      {typeof score === "number" && (
        <p className="mt-2 text-sm text-neutral-500">
          Site health: {score} out of 100 on our issue scale (lower is better)
        </p>
      )}

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {items.map((reason, i) => (
          <AnimatedItem
            key={reason + i}
            delay={i * 0.04}
            className="flex items-start gap-4 rounded-2xl border border-neutral-100 bg-white p-5 shadow-card"
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50">
              <X className="h-4 w-4 text-red-500" />
            </span>
            <div>
              <p className="text-sm font-semibold leading-snug text-neutral-900">
                {explainReason(reason)}
              </p>
              <p className="mt-1 text-xs text-neutral-400">{reason}</p>
            </div>
          </AnimatedItem>
        ))}
      </div>
    </AnimatedSection>
  );
}
