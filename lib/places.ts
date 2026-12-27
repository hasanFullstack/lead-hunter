import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { unstable_cache } from "next/cache";
import type { LivePlace, LiveReview, HoursPeriod } from "./types";

/**
 * Live Google Place data for a demo page, fetched by place_id at view time.
 *
 * Google Maps Platform terms: photo names "cannot be cached ... and can
 * expire", reviews and other Place content may not be stored, place IDs may.
 * So nothing from here is saved anywhere: the page fetches it (Next caches the
 * response for at most REVALIDATE_S), photos are served by redirecting the
 * browser to Google's own short-lived image URL (app/api/photo), and every
 * photo/review is shown with its author attribution and a Google Maps credit.
 *
 * Env: GOOGLE_PLACES_API_KEY (server-only). PLACES_MOCK=1 (or no key) reads
 * data/places-mock/<place_id>.json instead - used for local development and
 * the quality-check script, so they use no Google quota.
 */

export const REVALIDATE_S = 3600;
/** Google's photo URLs are short-lived; reuse one for 10 minutes (same as the browser cache on /api/photo). */
export const PHOTO_REVALIDATE_S = 600;
const FIELDS = [
  "rating", "userRatingCount", "priceLevel", "formattedAddress", "googleMapsUri",
  "regularOpeningHours", "photos", "reviews",
].join(",");

type Raw = {
  rating?: number;
  userRatingCount?: number;
  priceLevel?: string;
  formattedAddress?: string;
  googleMapsUri?: string;
  regularOpeningHours?: { weekdayDescriptions?: string[]; periods?: HoursPeriod[] };
  photos?: { name: string; authorAttributions?: { displayName?: string; uri?: string }[] }[];
  reviews?: {
    rating?: number;
    text?: { text?: string };
    originalText?: { text?: string };
    relativePublishTimeDescription?: string;
    googleMapsUri?: string;
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
  }[];
};

export const isMock = () => process.env.PLACES_MOCK === "1" || !process.env.GOOGLE_PLACES_API_KEY;

async function fetchRaw(placeId: string): Promise<Raw | null> {
  if (!/^[A-Za-z0-9_-]{10,}$/.test(placeId)) return null;
  if (isMock()) {
    try {
      return JSON.parse(await fs.readFile(path.join(process.cwd(), "data", "places-mock", `${placeId}.json`), "utf-8")) as Raw;
    } catch {
      return null;
    }
  }
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${placeId}?languageCode=en`, {
      headers: { "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY!, "X-Goog-FieldMask": FIELDS },
      next: { revalidate: REVALIDATE_S },
    });
    if (!res.ok) {
      // shows in Vercel > Logs: 403 = key restriction / API not enabled, 429 = daily cap reached
      console.warn(`[places] details ${res.status}: ${(await res.text()).slice(0, 300)}`);
      return null;
    }
    return (await res.json()) as Raw;
  } catch (e) {
    console.warn(`[places] details request failed: ${(e as Error).message}`);
    return null;
  }
}

/** Photo resource names for one place (used by the photo route; never stored). */
export async function photoNames(placeId: string): Promise<string[]> {
  const raw = await fetchRaw(placeId);
  return (raw?.photos || []).map((p) => p.name);
}

export async function getLivePlace(placeId: string, slug: string, maxPhotos = 6, maxReviews = 3): Promise<LivePlace | null> {
  const raw = await fetchRaw(placeId);
  if (!raw) return null;
  const reviews: LiveReview[] = (raw.reviews || [])
    .filter((r) => (r.rating || 0) >= 4 && (r.text?.text || "").trim().length >= 30)
    .slice(0, maxReviews)
    .map((r) => ({
      author: r.authorAttribution?.displayName || "Google user",
      authorUri: r.authorAttribution?.uri || null,
      authorPhoto: r.authorAttribution?.photoUri || null,
      rating: r.rating || 5,
      text: (r.text?.text || "").trim(),
      when: r.relativePublishTimeDescription || null,
      reviewUri: r.googleMapsUri || raw.googleMapsUri || null,
    }));
  return {
    rating: raw.rating ?? null,
    reviewCount: raw.userRatingCount ?? null,
    priceLevel: raw.priceLevel ?? null,
    address: raw.formattedAddress ?? null,
    mapsUri: raw.googleMapsUri ?? null,
    hours: raw.regularOpeningHours
      ? { weekdayText: raw.regularOpeningHours.weekdayDescriptions || [], periods: raw.regularOpeningHours.periods || [] }
      : null,
    photos: (raw.photos || []).slice(0, maxPhotos).map((p, i) => ({
      src: `/api/photo?slug=${encodeURIComponent(slug)}&i=${i}`,
      author: p.authorAttributions?.[0]?.displayName || null,
      authorUri: p.authorAttributions?.[0]?.uri || null,
    })),
    reviews,
  };
}

/**
 * Google's short-lived public URL for one photo (Place Photos media, skipHttpRedirect).
 * Cached per photo + width for PHOTO_REVALIDATE_S, so however many people open a
 * demo, each photo costs at most one Google call per 10 minutes.
 */
export async function photoUri(name: string, width: number): Promise<string | null> {
  if (isMock()) return name.startsWith("mock:") ? `/api/photo/mock?f=${encodeURIComponent(name.slice(5))}` : null;
  return cachedPhotoUri(name, width);
}

const cachedPhotoUri = unstable_cache(fetchPhotoUri, ["places-photo-uri"], { revalidate: PHOTO_REVALIDATE_S });

async function fetchPhotoUri(name: string, width: number): Promise<string | null> {
  try {
    const res = await fetch(
      `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${width}&skipHttpRedirect=true&key=${process.env.GOOGLE_PLACES_API_KEY}`,
      { cache: "no-store" },
    );
    if (!res.ok) {
      console.warn(`[places] photo ${res.status}: ${(await res.text()).slice(0, 300)}`);
      return null;
    }
    const j = (await res.json()) as { photoUri?: string };
    return j.photoUri || null;
  } catch {
    return null;
  }
}
