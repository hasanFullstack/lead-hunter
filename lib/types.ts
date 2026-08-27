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
}
