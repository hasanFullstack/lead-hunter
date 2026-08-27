import { MapPin } from "lucide-react";
import type { DemoCopy } from "@/lib/types";
import { AnimatedSection, AnimatedItem } from "@/components/AnimatedSection";

export function ServiceAreas({ copy }: { copy: DemoCopy }) {
  if (!copy.service_areas?.length) return null;

  return (
    <AnimatedSection id="areas" className="bg-neutral-50 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
            Areas we service
          </h2>
          <p className="mt-3 text-neutral-500">
            Proudly serving these local communities and surrounds.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {copy.service_areas.map((area, i) => (
            <AnimatedItem key={area} delay={i * 0.03}>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm">
                <MapPin className="h-3.5 w-3.5" style={{ color: "var(--brand)" }} />
                {area}
              </span>
            </AnimatedItem>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}
