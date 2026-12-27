import { DM_Sans, Manrope } from "next/font/google";

// Netdevtech type everywhere: Manrope headings, DM Sans body (each cuisine theme keeps its
// own colours). Two self-hosted variable fonts, preloaded - nothing else to download.
export const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--f-ndt-head" });
export const dmSans = DM_Sans({ subsets: ["latin"], display: "swap", variable: "--f-ndt-body" });

export const fontVars = [manrope, dmSans].map((f) => f.variable).join(" ");
