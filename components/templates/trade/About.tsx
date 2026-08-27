import { CheckCircle2 } from "lucide-react";
import type { DemoCopy } from "@/lib/types";
import { AnimatedSection, AnimatedItem } from "@/components/AnimatedSection";

export function About({ copy }: { copy: DemoCopy }) {
  const paragraphs = copy.about_body.split("\n\n").filter(Boolean);

  return (
    <AnimatedSection
      id="about"
      className="bg-neutral-50 py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-14 px-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <h2 className="text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
            {copy.about_heading}
          </h2>
          <div className="mt-6 space-y-4">
            {paragraphs.map((para, i) => (
              <p key={i} className="text-base leading-relaxed text-neutral-600">
                {para}
              </p>
            ))}
          </div>
        </div>

        {copy.why_us?.length > 0 && (
          <div className="space-y-6 lg:col-span-2">
            {copy.why_us.map((point, i) => (
              <AnimatedItem
                key={point.title}
                delay={i * 0.08}
                className="flex gap-4 rounded-2xl bg-white p-5 shadow-card"
              >
                <CheckCircle2
                  className="mt-0.5 h-6 w-6 shrink-0"
                  style={{ color: "var(--brand)" }}
                />
                <div>
                  <h3 className="font-bold text-neutral-950">{point.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                    {point.body}
                  </p>
                </div>
              </AnimatedItem>
            ))}
          </div>
        )}
      </div>
    </AnimatedSection>
  );
}
