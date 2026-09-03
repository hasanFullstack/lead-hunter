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
