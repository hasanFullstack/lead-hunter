export interface DemoTheme {
  primary: string;
  accent: string;
}

export interface DemoBusiness {
  name: string;
  phone: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  niche: string;
  category: string;
  rating: number;
  review_count: number;
  maps_url: string;
  current_website?: string;
  hours?: string[];
}

export interface DemoService {
  name: string;
  blurb: string;
}

export interface DemoWhyUs {
  title: string;
  body: string;
}

export interface DemoTestimonial {
  quote: string;
  author: string;
  rating: number;
}

export interface DemoFaq {
  q: string;
  a: string;
}

export interface DemoCopy {
  tagline: string;
  hero_headline: string;
  hero_sub: string;
  cta_primary: string;
  about_heading: string;
  about_body: string;
  services_intro?: string;
  trust_points?: string[];
  services: DemoService[];
  why_us: DemoWhyUs[];
  testimonials: DemoTestimonial[];
  service_areas: string[];
  faq: DemoFaq[];
  meta_title: string;
  meta_description: string;
}

export interface DemoAudit {
  bucket: string;
  score: number;
  reasons: string;
}

export interface DemoAgency {
  name: string;
  url: string;
  email: string;
}

export interface DemoScreenshots {
  /** data: URI, or null if the current site couldn't be captured (dead/unreachable). */
  current: string | null;
  /** data: URI of the rebuilt demo's own homepage, portrait (390x844) - used on /compare. */
  rebuilt: string;
  /** Same page, wide (1100x700) - used as the banner image in outreach emails. */
  email: string;
}

export interface DemoDocument {
  slug: string;
  place_id: string;
  status: string;
  template: string;
  theme: DemoTheme;
  business: DemoBusiness;
  copy: DemoCopy;
  audit: DemoAudit;
  agency: DemoAgency;
  generated_at: string;
  /** Self-hosted (Playwright) screenshots baked in by screenshot_demos.py -
   *  absent until that's been run for this demo. */
  screenshots?: DemoScreenshots;
}

// ---------------------------------------------------------------------------
// Restaurant demos (template "restaurant"), built by leads/build_restaurant_demos.py.
// Only the restaurant's OWN data is stored here. Rating, hours, address, photos
// and reviews come live from Google Places by place_id when the page is viewed
// (Google's terms don't allow storing them) - see lib/places.ts.
// ---------------------------------------------------------------------------

export interface MenuItem {
  name: string;
  description: string;
  price: string | null;
  /** True when the price is a typical sample price (sample menus only), not theirs. */
  price_sample?: boolean;
}

export interface MenuCategory {
  name: string;
  items: MenuItem[];
}

export type RestaurantThemeName = "street_grill" | "cafe" | "levantine" | "desi" | "beauty";

export interface RestaurantDoc {
  slug: string;
  place_id: string;
  status: string;
  template: "restaurant";
  country: string;
  industry: string;
  theme: { name: RestaurantThemeName; primary: string; accent: string; accent_source: string };
  business: { name: string; cuisine: string; area: string; city: string; timezone: string; current_website: string; whatsapp?: string | null };
  branches?: { name: string; area: string; maps: string; current: boolean }[];
  labels?: DemoLabels;
  /** data: the logo resized and stored with the demo (data URI), so it never loads from their server. */
  logo: { url: string; source: string; light?: boolean; data?: string | null } | null;
  website_photos: string[];
  menu: { source: string; source_url: string | null; is_sample: boolean; categories: MenuCategory[] };
  featured: (MenuItem & { category: string }) | null;
  sources: Record<string, string>;
  agency: DemoAgency;
  pricing: { currency: string; claim_price: number | null };
  max_photos: number;
  /** Menu pictures: illustrated dish icons (default) or licensed sample stock photos (lib/stockPhotos.ts). */
  menu_images?: "icons" | "stock";
  max_reviews: number;
  generated_at: string;
}

/** Industry wording from the profile (restaurants: "Order on WhatsApp"; salons: "Book on WhatsApp" ...). */
export interface DemoLabels {
  modes?: { id: string; label: string; icon: string; note: string }[];
  menu_title?: string;
  item_word?: string;
  add?: string;
  add_to_cart?: string;
  cart_title?: string;
  view_cart?: string;
  cta?: string;
  message_intro?: string;
  toast?: string;
  sample_note?: string;
  /** Shown instead of sample_note when the menu came from their own website. */
  real_menu_note?: string;
  owner_title?: string;
  owner_points?: [string, string][];
}

/** Google Place data fetched live at view time (never stored). */
export interface LivePlace {
  rating: number | null;
  reviewCount: number | null;
  priceLevel: string | null;
  address: string | null;
  mapsUri: string | null;
  hours: { weekdayText: string[]; periods: HoursPeriod[] } | null;
  photos: { src: string; author: string | null; authorUri: string | null }[];
  reviews: LiveReview[];
}

export interface HoursPeriod {
  open: { day: number; hour: number; minute: number };
  close?: { day: number; hour: number; minute: number };
}

export interface LiveReview {
  author: string;
  authorUri: string | null;
  authorPhoto: string | null;
  rating: number;
  text: string;
  when: string | null;
  reviewUri: string | null;
}
