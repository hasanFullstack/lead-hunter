import type { RestaurantThemeName } from "@/lib/types";

/**
 * The restaurant themes. All use Netdevtech's type (Manrope + DM Sans) and 12/16/20px radii;
 * each keeps its own surfaces, ink and photo treatment; the restaurant's own brand colour (--accent, already
 * darkened so white text on it passes WCAG AA) is the accent in all of them.
 */
export interface RestaurantTheme {
  label: string;
  head: string; // CSS font-family var
  body: string;
  headWeight: number;
  headCase: "uppercase" | "none";
  headTracking: string;
  radius: { sm: string; md: string; lg: string };
  bg: string; // page
  surface: string; // cards
  surface2: string; // subtle fills
  ink: string; // main text
  muted: string; // secondary text
  line: string; // borders
  dark: boolean;
  photo: string; // CSS filter for photos
  scrim: string; // hero gradient
}

export const THEMES: Record<RestaurantThemeName, RestaurantTheme> = {
  street_grill: {
    label: "Street & grill",
    head: "var(--f-ndt-head)", body: "var(--f-ndt-body)", headWeight: 800, headCase: "none", headTracking: "-0.02em",
    radius: { sm: "12px", md: "16px", lg: "20px" },
    bg: "#121110", surface: "#1C1A18", surface2: "#262321", ink: "#F6F1EA", muted: "#B9AFA3", line: "#34302C", dark: true,
    photo: "contrast(1.08) saturate(1.1)",
    scrim: "linear-gradient(180deg, rgba(10,9,8,0.15) 0%, rgba(10,9,8,0.35) 45%, rgba(18,17,16,0.96) 100%)",
  },
  cafe: {
    label: "Café",
    head: "var(--f-ndt-head)", body: "var(--f-ndt-body)", headWeight: 800, headCase: "none", headTracking: "-0.02em",
    radius: { sm: "12px", md: "16px", lg: "20px" },
    bg: "#FAF6F0", surface: "#FFFFFF", surface2: "#F2ECE3", ink: "#2A241F", muted: "#675D54", line: "#E9E1D6", dark: false,
    photo: "saturate(0.95) brightness(1.03)",
    scrim: "linear-gradient(180deg, rgba(250,246,240,0) 35%, rgba(42,36,31,0.25) 60%, rgba(42,36,31,0.82) 100%)",
  },
  levantine: {
    label: "Levantine & fine",
    head: "var(--f-ndt-head)", body: "var(--f-ndt-body)", headWeight: 800, headCase: "none", headTracking: "-0.02em",
    radius: { sm: "12px", md: "16px", lg: "20px" },
    bg: "#F4EFE6", surface: "#FFFCF6", surface2: "#EBE3D5", ink: "#1D1A16", muted: "#5C554B", line: "#DED4C3", dark: false,
    photo: "saturate(0.9) contrast(1.04)",
    scrim: "linear-gradient(180deg, rgba(29,26,22,0.05) 30%, rgba(29,26,22,0.45) 62%, rgba(29,26,22,0.9) 100%)",
  },
  beauty: {
    // Phase 6 (salons & spas): soft blush surfaces, elegant serif, generous radius
    label: "Beauty",
    head: "var(--f-ndt-head)", body: "var(--f-ndt-body)", headWeight: 800, headCase: "none", headTracking: "-0.02em",
    radius: { sm: "12px", md: "16px", lg: "20px" },
    bg: "#FBF5F3", surface: "#FFFFFF", surface2: "#F4E6E2", ink: "#2B1E22", muted: "#6E5560", line: "#EEDDD8", dark: false,
    photo: "saturate(0.95) brightness(1.04)",
    scrim: "linear-gradient(180deg, rgba(43,30,34,0.05) 30%, rgba(43,30,34,0.4) 60%, rgba(43,30,34,0.88) 100%)",
  },
  desi: {
    label: "Desi",
    head: "var(--f-ndt-head)", body: "var(--f-ndt-body)", headWeight: 800, headCase: "none", headTracking: "-0.02em",
    radius: { sm: "12px", md: "16px", lg: "20px" },
    bg: "#FFF8EE", surface: "#FFFFFF", surface2: "#F8ECDB", ink: "#33190C", muted: "#7D5E4B", line: "#F0E0C9", dark: false,
    photo: "saturate(1.12) contrast(1.05)",
    scrim: "linear-gradient(180deg, rgba(51,25,12,0.05) 30%, rgba(51,25,12,0.45) 60%, rgba(51,25,12,0.92) 100%)",
  },
};

/** Netdevtech brand tokens - used only for Netdevtech's own elements (badge, claim, owner panel). */
export const NDT = {
  primary: "#4F14EE",
  violet: "#7C4DFF",
  gradient: "linear-gradient(160deg, #0D0630 0%, #1A0B4A 55%, #120933 100%)",
  ink: "#132034",
  slate: "#56667D",
  cloud: "#F7F9FC",
  mist: "#E6E9F1",
  live: "#4ADE80", // status dots only
};
