import {
  Wrench,
  Fence,
  DoorOpen,
  Waves,
  TreePine,
  Layers,
  Square,
  Grid3X3,
  Droplets,
  Flame,
  Zap,
  Hammer,
  Paintbrush,
  Trees,
  Home,
  ShieldCheck,
  SprayCan,
  Wind,
  Brush,
  type LucideIcon,
} from "lucide-react";

const KEYWORD_MAP: Array<{ icon: LucideIcon; keywords: string[] }> = [
  { icon: Fence, keywords: ["fence", "fencing"] },
  { icon: DoorOpen, keywords: ["gate"] },
  { icon: Hammer, keywords: ["repair"] },
  { icon: ShieldCheck, keywords: ["security"] },
  { icon: Waves, keywords: ["pool"] },
  { icon: TreePine, keywords: ["timber", "wood"] },
  { icon: Layers, keywords: ["colorbond", "steel"] },
  { icon: Square, keywords: ["concrete", "driveway", "slab"] },
  { icon: Paintbrush, keywords: ["paint"] },
  { icon: Grid3X3, keywords: ["tile", "tiling"] },
  { icon: Trees, keywords: ["garden", "lawn", "landscap"] },
  { icon: Home, keywords: ["roof", "gutter"] },
  { icon: Droplets, keywords: ["plumb", "drain", "water"] },
  { icon: Flame, keywords: ["gas", "hot water"] },
  { icon: Zap, keywords: ["electric", "light", "power"] },
  { icon: SprayCan, keywords: ["clean", "pressure"] },
  { icon: Wind, keywords: ["aircon", "cooling"] },
  { icon: Brush, keywords: ["plaster", "render"] },
];

/** Picks a lucide icon for a service based on keywords in its name. */
export function getServiceIcon(name: string): LucideIcon {
  const haystack = name.toLowerCase();
  for (const entry of KEYWORD_MAP) {
    if (entry.keywords.some((kw) => haystack.includes(kw))) {
      return entry.icon;
    }
  }
  return Wrench;
}
