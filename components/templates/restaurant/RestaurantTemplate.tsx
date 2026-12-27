import type { RestaurantDoc } from "@/lib/types";
import { getLivePlace } from "@/lib/places";
import { allow } from "@/lib/ratelimit";
import { getSiteBaseUrl } from "@/lib/site";
import { RestaurantApp } from "./RestaurantApp";

/**
 * Server part: fetch Google's live data (never stored) and hand everything to the client app.
 * Only reached for slugs that exist in the demos collection. Over the per-IP limit the
 * page still renders, just without the Google parts (no Google call is made).
 */
export async function RestaurantTemplate({ doc }: { doc: RestaurantDoc }) {
  const live = doc.place_id && (await allow("page"))
    ? await getLivePlace(doc.place_id, doc.slug, doc.max_photos ?? 6, doc.max_reviews ?? 3)
    : null;
  const base = (process.env.NEXT_PUBLIC_AGENCY_URL || doc.agency?.url || "https://netdevtech.io").replace(/\/$/, "");
  const q = new URLSearchParams({ demo: doc.slug });
  if (doc.pricing?.currency) q.set("currency", doc.pricing.currency);
  if (doc.pricing?.claim_price != null) q.set("price", String(doc.pricing.claim_price));
  return (
    <RestaurantApp
      doc={doc}
      live={live}
      claimUrl={`${base}/claim?${q.toString()}`}
      demoUrl={`${getSiteBaseUrl()}/${doc.slug}`}
      ndtWhatsapp={(process.env.NEXT_PUBLIC_NDT_WHATSAPP || "").replace(/\D/g, "")}
    />
  );
}
