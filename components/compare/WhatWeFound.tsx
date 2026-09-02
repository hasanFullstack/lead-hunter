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
    <AnimatedSection className="mx-auto max-w-3xl px-4 py-16 sm:py-20">
      <h2 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
        What we found
      </h2>

      {typeof score === "number" && (
        <p className="mt-2 text-sm text-neutral-500">
          Site health: {score} out of 100 on our issue scale (lower is better)
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3">
        {items.map((reason, i) => (
          <AnimatedItem
            key={reason + i}
            delay={i * 0.04}
            className="flex items-start gap-3 rounded-2xl border border-neutral-100 bg-white p-4 shadow-card"
          >
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-50">
              <X className="h-3.5 w-3.5 text-red-500" />
            </span>
            <p className="text-sm leading-relaxed text-neutral-700">
              {explainReason(reason)}
            </p>
          </AnimatedItem>
        ))}
      </div>
    </AnimatedSection>
  );
}
