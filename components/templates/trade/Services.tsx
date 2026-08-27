import type { DemoCopy } from "@/lib/types";
import { AnimatedSection, AnimatedItem } from "@/components/AnimatedSection";
import { getServiceIcon } from "./serviceIcon";

export function Services({ copy }: { copy: DemoCopy }) {
  if (!copy.services?.length) return null;

  return (
    <AnimatedSection id="services" className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
          What we do
        </h2>
        <p className="mt-3 text-neutral-500">
          {copy.services_intro ??
            `A full range of ${copy.services.length > 1 ? "services" : "service"} to keep your property running smoothly.`}
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {copy.services.slice(0, 6).map((service, i) => {
          const Icon = getServiceIcon(service.name);
          return (
            <AnimatedItem
              key={service.name}
              delay={(i % 3) * 0.08}
              className="group rounded-2xl border border-neutral-100 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-soft"
            >
              <div
                className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
                style={{ backgroundColor: "color-mix(in srgb, var(--brand) 12%, white)" }}
              >
                <Icon className="h-6 w-6" style={{ color: "var(--brand)" }} />
              </div>
              <h3 className="text-lg font-bold text-neutral-950">
                {service.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                {service.blurb}
              </p>
            </AnimatedItem>
          );
        })}
      </div>
    </AnimatedSection>
  );
}
