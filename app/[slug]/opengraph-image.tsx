import { ImageResponse } from "next/og";
import { promises as fs } from "fs";
import path from "path";
import { getDemo } from "@/lib/demo";
import { getLivePlace } from "@/lib/places";
import type { RestaurantDoc } from "@/lib/types";
import { THEMES } from "@/components/templates/restaurant/themes";
import { dishIconFor, dishIconSvg, heroIcons } from "@/components/templates/restaurant/dishIcons";

/**
 * Link-preview card (WhatsApp, email, Instagram, iMessage...): 1200x630 PNG per demo.
 * Name, area, live Google rating (the same cached Place Details answer the page uses -
 * basic fields only, never photos or reviews), and a phone-frame render of the demo's
 * hero + one dish card. Cached for a day on the CDN; regenerates in the background.
 * Fonts are local files (assets/og), so generating it fetches nothing but the rating.
 */
export const runtime = "nodejs";
export const revalidate = 86400;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Concept ordering site by Netdevtech";

const FONT_DIR = path.join(process.cwd(), "assets", "og");
let fonts: Promise<{ name: string; data: Buffer; weight: 500 | 700 | 800; style: "normal" }[]> | null = null;
const loadFonts = () =>
  (fonts ??= Promise.all([
    fs.readFile(path.join(FONT_DIR, "manrope-latin-800-normal.woff")).then((data) => ({ name: "Manrope", data, weight: 800 as const, style: "normal" as const })),
    fs.readFile(path.join(FONT_DIR, "dm-sans-latin-500-normal.woff")).then((data) => ({ name: "DM Sans", data, weight: 500 as const, style: "normal" as const })),
    fs.readFile(path.join(FONT_DIR, "dm-sans-latin-700-normal.woff")).then((data) => ({ name: "DM Sans", data, weight: 700 as const, style: "normal" as const })),
  ]));

/** Blend two #rrggbb colours (t = share of b). */
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(/^#[0-9a-f]{6}$/i.test(a) ? a : "#C2410C"), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
const STAR = `data:image/svg+xml;base64,${Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#F5B400" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>').toString("base64")}`;
const svgUri = (name: string) => `data:image/svg+xml;base64,${Buffer.from(dishIconSvg(name)).toString("base64")}`;
const SMALL = new Set(["and", "of", "the", "by", "in", "at", "on", "de", "di", "da", "del", "la", "le", "bin", "w", "n"]);
const titleCase = (s: string) => {
  const w = s.split(" ");
  if (!w.some((x) => /^[A-Z]/.test(x)) || !w.some((x) => /^[a-z]{2,}$/.test(x))) return s;
  return w.map((x, i) => (/^[a-z]{2,}$/.test(x) && !(i && SMALL.has(x)) ? x[0].toUpperCase() + x.slice(1) : x)).join(" ");
};

export default async function Image({ params }: { params: { slug: string } }) {
  const [demo, fontData] = await Promise.all([getDemo(params.slug), loadFonts()]);
  const doc = demo && (demo as unknown as { template?: string }).template === "restaurant" ? (demo as unknown as RestaurantDoc) : null;

  if (!doc) {
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#151515", color: "#fff", fontFamily: "Manrope", fontSize: 64 }}>
          Netdevtech
        </div>
      ),
      { ...size, fonts: fontData },
    );
  }

  const live = doc.place_id ? await getLivePlace(doc.place_id, doc.slug, 0, 0).catch(() => null) : null;
  const t = THEMES[doc.theme?.name] || THEMES.street_grill;
  const accent = /^#[0-9a-f]{6}$/i.test(doc.theme?.primary || "") ? doc.theme.primary : "#C2410C";
  const name = titleCase(doc.business.name);
  const area = [doc.business.cuisine, doc.business.area].filter(Boolean).join(" · ");
  const cats = doc.menu?.categories || [];
  const beauty = doc.theme?.name === "beauty";
  const floating = heroIcons(doc.business.cuisine || "", cats.flatMap((c) => c.items.map((i) => ({ name: i.name, category: c.name }))), beauty).slice(0, name.length > 14 ? 2 : 3);
  const dish = doc.featured || (cats[0]?.items[0] ? { ...cats[0].items[0], category: cats[0].name } : null);
  const dishIcon = dish ? dishIconFor(dish.name, dish.category, doc.business.cuisine || "", beauty) : "plate";
  // the image renderer reads PNG/JPEG/SVG; a WebP logo becomes a monogram tile instead
  const logo = doc.logo?.data && /^data:image\/(png|jpe?g|svg\+xml)/.test(doc.logo.data) ? doc.logo.data : null;
  const rating = live?.rating != null ? live.rating.toFixed(1) : null;
  const reviews = live?.reviewCount != null ? `· ${live.reviewCount.toLocaleString("en-US")} Google reviews` : "";
  const deep = mix(accent, "#000000", 0.55);
  const nameSize = name.length > 16 ? 62 : name.length > 10 ? 72 : 88;
  const wa = doc.labels?.cta || "Order on WhatsApp";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "DM Sans", color: "#fff",
        background: `linear-gradient(135deg, ${mix(accent, "#000000", 0.25)} 0%, ${deep} 60%, ${mix(accent, "#000000", 0.75)} 100%)` }}>
        {/* left: text */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 700, padding: "0 0 0 80px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {logo ? (
              <div style={{ display: "flex", width: 76, height: 76, borderRadius: 20, background: doc.logo?.light ? "#151515" : "#ffffff", padding: 8, alignItems: "center", justifyContent: "center" }}>
                {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
                <img src={logo} width={60} height={60} style={{ objectFit: "contain" }} />
              </div>
            ) : (
              <div style={{ display: "flex", width: 76, height: 76, borderRadius: 20, background: "rgba(255,255,255,0.16)", border: "2px solid rgba(255,255,255,0.3)",
                alignItems: "center", justifyContent: "center", fontFamily: "Manrope", fontSize: 40 }}>{name.slice(0, 1).toUpperCase()}</div>
            )}
            <div style={{ display: "flex", fontSize: 22, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.75)" }}>Your own ordering site</div>
          </div>
          <div style={{ display: "flex", marginTop: 28, fontFamily: "Manrope", fontSize: nameSize, lineHeight: 1.02, letterSpacing: -2 }}>{name}</div>
          {area && <div style={{ display: "flex", marginTop: 14, fontSize: 32, color: "rgba(255,255,255,0.85)" }}>{area}</div>}
          {rating && (
            <div style={{ display: "flex", marginTop: 30 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#ffffff", color: "#1a1a1a", borderRadius: 999, padding: "12px 24px", fontSize: 28, fontWeight: 700 }}>
                <span>{rating}</span>
                {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
                <img src={STAR} width={28} height={28} />
                {reviews && <span style={{ fontWeight: 500, color: "#444" }}>{reviews}</span>}
              </div>
            </div>
          )}
          <div style={{ display: "flex", marginTop: 34, fontSize: 24, color: "rgba(255,255,255,0.8)" }}>0% commission · orders straight to your WhatsApp</div>
          <div style={{ display: "flex", gap: 7, marginTop: 40, fontSize: 20, color: "rgba(255,255,255,0.6)" }}>
            <span>Concept by</span><span style={{ fontFamily: "Manrope", color: "rgba(255,255,255,0.85)" }}>Netdevtech</span>
          </div>
        </div>

        {/* right: phone frame with the demo's hero + a dish card */}
        <div style={{ position: "absolute", right: 96, top: 44, width: 330, height: 640, display: "flex", flexDirection: "column", borderRadius: 48,
          border: "11px solid #0b0b0b", background: t.bg, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,0.55)" }}>
          <div style={{ display: "flex", flexDirection: "column", position: "relative", height: 300, padding: "0 22px 26px", justifyContent: "flex-end",
            background: `linear-gradient(160deg, ${mix(accent, "#ffffff", 0.12)} 0%, ${deep} 100%)` }}>
            {floating.map((k, i) => (
              <div key={k} style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 18,
                background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.25)",
                ...[{ left: 20, top: 34, width: 70, height: 70 }, { right: 22, top: 26, width: 92, height: 92 }, { right: 84, top: 120, width: 64, height: 64 }][i] }}>
                {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
                <img src={svgUri(k)} width={[48, 66, 44][i]} height={[48, 66, 44][i]} />
              </div>
            ))}
            <div style={{ display: "flex", fontFamily: "Manrope", fontSize: name.length > 18 ? 26 : 32, lineHeight: 1.05, letterSpacing: -0.5 }}>{name}</div>
            {area && <div style={{ display: "flex", marginTop: 4, fontSize: 15, color: "rgba(255,255,255,0.85)" }}>{area}</div>}
            {rating && (
              <div style={{ display: "flex", marginTop: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 4, background: "#fff", color: "#1a1a1a", borderRadius: 999, padding: "4px 11px", fontSize: 13, fontWeight: 700 }}>
                  <span>{rating}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
                  <img src={STAR} width={13} height={13} />
                  {reviews && <span style={{ fontWeight: 500, color: "#444" }}>{reviews}</span>}
                </div>
              </div>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", padding: "18px 16px", marginTop: -14, borderRadius: "20px 20px 0 0", background: t.bg }}>
            <div style={{ display: "flex", borderRadius: 14, padding: 4, background: t.surface2, fontSize: 14, fontWeight: 700 }}>
              {(doc.labels?.modes?.map((m) => m.label) || ["Delivery", "Pickup", "Dine-in QR"]).slice(0, 3).map((m, i) => (
                <div key={m} style={{ display: "flex", flex: 1, justifyContent: "center", padding: "8px 0", borderRadius: 10, background: i === 0 ? t.surface : "transparent", color: i === 0 ? t.ink : t.muted }}>{m}</div>
              ))}
            </div>
            {dish && (
              <div style={{ display: "flex", flexDirection: "column", marginTop: 14, borderRadius: 18, overflow: "hidden", background: t.surface, border: `1px solid ${t.line}` }}>
                <div style={{ display: "flex", height: 120, alignItems: "center", justifyContent: "center",
                  background: `linear-gradient(145deg, ${mix(t.surface2, accent, 0.26)} 0%, ${mix(t.surface, accent, 0.09)} 100%)` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
                  <img src={svgUri(dishIcon)} width={96} height={96} />
                </div>
                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "12px 14px" }}>
                  <div style={{ display: "flex", flexDirection: "column", maxWidth: 180 }}>
                    <div style={{ display: "flex", fontFamily: "Manrope", fontSize: 18, color: t.ink, lineHeight: 1.15 }}>{dish.name}</div>
                    {dish.price && <div style={{ display: "flex", marginTop: 4, fontSize: 15, fontWeight: 700, color: t.dark ? t.ink : accent }}>{dish.price}</div>}
                  </div>
                  <div style={{ display: "flex", flexShrink: 0, whiteSpace: "nowrap", borderRadius: 999, padding: "6px 14px", fontSize: 14, fontWeight: 700,
                    color: t.dark ? mix(accent, "#ffffff", 0.62) : accent, border: `1.5px solid ${t.dark ? mix(accent, "#ffffff", 0.62) : accent}` }}>+ Add</div>
                </div>
              </div>
            )}
            <div style={{ display: "flex", marginTop: 14, borderRadius: 16, padding: "12px 16px", background: accent, color: "#fff", fontSize: 15, fontWeight: 700, justifyContent: "center" }}>{wa}</div>
          </div>
        </div>

      </div>
    ),
    { ...size, fonts: fontData },
  );
}
