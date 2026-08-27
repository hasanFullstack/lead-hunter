import { Star } from "lucide-react";
import type { DemoBusiness, DemoCopy } from "@/lib/types";
import { AnimatedSection, AnimatedItem } from "@/components/AnimatedSection";

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className="h-4 w-4"
          style={
            i < count
              ? { color: "var(--accent)", fill: "var(--accent)" }
              : { color: "#e5e5e5" }
          }
        />
      ))}
    </div>
  );
}

export function Reviews({
  business,
  copy,
}: {
  business: DemoBusiness;
  copy: DemoCopy;
}) {
  if (business.review_count === 0) return null;

  const hasTestimonials = Boolean(copy.testimonials?.length);

  return (
    <AnimatedSection id="reviews" className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
          What locals are saying
        </h2>
        {business.review_count > 0 && (
          <p className="mt-3 text-neutral-500">
            {business.rating.toFixed(1)} average from {business.review_count} Google
            reviews
          </p>
        )}
      </div>

      {hasTestimonials ? (
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {copy.testimonials.map((t, i) => (
            <AnimatedItem
              key={t.author + i}
              delay={(i % 3) * 0.08}
              className="flex flex-col rounded-2xl border border-neutral-100 bg-white p-6 shadow-card"
            >
              <Stars count={t.rating} />
              <p className="mt-4 flex-1 text-sm leading-relaxed text-neutral-700">
                &ldquo;{t.quote}&rdquo;
              </p>
              <p className="mt-4 text-sm font-semibold text-neutral-950">
                {t.author}
              </p>
            </AnimatedItem>
          ))}
        </div>
      ) : (
        <AnimatedItem className="mx-auto mt-12 flex max-w-xl flex-col items-center rounded-2xl border border-neutral-100 bg-white p-8 text-center shadow-card">
          <Stars count={5} />
          <p className="mt-4 text-lg font-semibold text-neutral-950">
            {business.rating.toFixed(1)} out of 5 from {business.review_count} Google reviews
          </p>
          <a
            href={business.maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
            style={{ backgroundColor: "var(--brand)" }}
          >
            Read our reviews on Google
          </a>
        </AnimatedItem>
      )}

      {hasTestimonials && business.maps_url && (
        <div className="mt-10 text-center">
          <a
            href={business.maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold underline decoration-2 underline-offset-4"
            style={{ color: "var(--brand)" }}
          >
            Read all reviews on Google
          </a>
        </div>
      )}
    </AnimatedSection>
  );
}
