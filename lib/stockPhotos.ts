/**
 * Optional per demo (doc.menu_images = "stock"): free-licence stock photos instead of the
 * illustrated icons, shown with a small "sample photo" tag. Files live in public/stock/
 * (stored locally, never hot-linked); every entry records its source and licence here.
 *
 * Only add photos whose licence allows commercial use without permission (Unsplash
 * License, Pexels License). Key = dish icon key from dishIcons.tsx (burger, shawarma, ...).
 * Missing keys fall back to the icon, so a partial set is fine. Empty by default.
 */
export type StockPhoto = { src: string; credit: string; source: string; licence: "Unsplash License" | "Pexels License" };

export const STOCK_PHOTOS: Record<string, StockPhoto> = {
  // burger: { src: "/stock/burger.webp", credit: "Photographer Name", source: "https://unsplash.com/photos/<id>", licence: "Unsplash License" },
};
