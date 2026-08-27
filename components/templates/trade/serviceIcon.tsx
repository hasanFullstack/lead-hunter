import {
  Wrench,
  Droplets,
  Flame,
  Zap,
  Hammer,
  Paintbrush,
  Trees,
  Home,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const KEYWORD_MAP: Array<{ icon: LucideIcon; keywords: string[] }> = [
  {
    icon: Droplets,
    keywords: ["drain", "water", "leak", "pipe", "plumb", "tap", "toilet"],
  },
  { icon: Flame, keywords: ["gas", "heater", "hot water", "heating"] },
  { icon: Zap, keywords: ["electric", "wiring", "power", "switchboard"] },
  {
    icon: Hammer,
    keywords: ["renovation", "reno", "build", "construction", "carpentry", "fit-off", "fitout"],
  },
  { icon: Paintbrush, keywords: ["paint"] },
  { icon: Trees, keywords: ["tree", "garden", "lawn", "landscap"] },
  { icon: Home, keywords: ["roof", "house", "home"] },
  {
    icon: ShieldCheck,
    keywords: ["safety", "insured", "licensed", "compliance", "inspection", "test"],
  },
  { icon: Sparkles, keywords: ["clean", "tidy", "detail"] },
];

/** Picks a lucide icon for a service based on keywords in its name/blurb. */
export function getServiceIcon(name: string, blurb = ""): LucideIcon {
  const haystack = `${name} ${blurb}`.toLowerCase();
  for (const entry of KEYWORD_MAP) {
    if (entry.keywords.some((kw) => haystack.includes(kw))) {
      return entry.icon;
    }
  }
  return Wrench;
}
