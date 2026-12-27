import { Cormorant_Garamond, DM_Sans, Fraunces, Inter, Jost, Manrope, Nunito_Sans, Oswald, Playfair_Display, Poppins } from "next/font/google";

// next/font needs literal options (no spreads). Variable fonts get no weight list.
// preload: false everywhere - each page only uses its own theme's two fonts plus
// Netdevtech's, and the browser only downloads a font file when text uses it.
export const manrope = Manrope({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-ndt-head" });
export const dmSans = DM_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-ndt-body" });

export const oswald = Oswald({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-grill-head" });
export const inter = Inter({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-grill-body" });
export const fraunces = Fraunces({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-cafe-head" });
export const nunito = Nunito_Sans({ subsets: ["latin"], display: "swap", preload: false, adjustFontFallback: false, variable: "--f-cafe-body" });
export const cormorant = Cormorant_Garamond({ subsets: ["latin"], display: "swap", preload: false, weight: ["500", "600", "700"], variable: "--f-lev-head" });
export const jost = Jost({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-lev-body" });
export const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-desi-head" });
export const poppins = Poppins({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "500", "600"], variable: "--f-desi-body" });

export const fontVars = [manrope, dmSans, oswald, inter, fraunces, nunito, cormorant, jost, playfair, poppins]
  .map((f) => f.variable)
  .join(" ");
