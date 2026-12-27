"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion, useScroll, useTransform, type Variants,
} from "framer-motion";
import { CalendarCheck, Check, Clock, Home, MapPin, Minus, Navigation, Plus, QrCode, ShoppingBag, Sparkles, Star, Store, Truck, X } from "lucide-react";
import type { DemoLabels, LivePlace, MenuItem, RestaurantDoc } from "@/lib/types";
import { fontVars } from "./fonts";
import { NDT, THEMES } from "./themes";
import { openStatus, nowIn } from "./hours";

const EASE = [0.22, 1, 0.36, 1] as const;
const ICONS = { truck: Truck, bag: ShoppingBag, qr: QrCode, calendar: CalendarCheck, home: Home, store: Store, sparkles: Sparkles };
const DEFAULT_LABELS: Required<DemoLabels> = {
  modes: [
    { id: "delivery", label: "Delivery", icon: "truck", note: "Delivered by your own riders, straight from your kitchen." },
    { id: "pickup", label: "Pickup", icon: "bag", note: "Order ahead and collect - ready when you arrive." },
    { id: "dinein", label: "Dine-in QR", icon: "qr", note: "Guests scan the QR on the table and order from their phone." },
  ],
  menu_title: "Menu",
  item_word: "dish",
  add: "Add",
  add_to_cart: "Add to order",
  cart_title: "Your order",
  view_cart: "View order",
  cta: "Order on WhatsApp",
  message_intro: "I'd like to order:",
  toast: "In your live version this goes straight to your WhatsApp",
  sample_note: "Sample menu - your real menu, prices and photos go here.",
  owner_title: "This could be {name}'s own ordering site.",
  owner_points: [
    ["Your own ordering", "0% commission - orders come to you, not an app"],
    ["WhatsApp orders", "Every order lands straight in your WhatsApp"],
    ["QR dine-in", "Guests scan the table QR and order from their phone"],
    ["Your real menu", "Your dishes, prices, photos and opening hours"],
  ],
};
type Mode = string;
const fmtPhone = (e164: string) => e164.replace(/^\+971(5\d)(\d{3})(\d{4})$/, "+971 $1 $2 $3").replace(/^\+971(\d)(\d{3})(\d{4})$/, "+971 $1 $2 $3");

const priceNum = (p: string | null) => (p ? Number((p.match(/\d+(?:\.\d+)?/) || ["0"])[0]) : null);
const fmtMoney = (n: number, cur: string) => `${cur} ${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** An image that swaps to `fallback` (or disappears) if Google/the site can't serve it - never a broken box. */
function SafeImage({ src, alt, priority, sizes, style, className, fallback, onFail }: { src: string; alt: string; priority?: boolean; sizes: string; style?: React.CSSProperties; className?: string; fallback?: React.ReactNode; onFail?: () => void }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <>{fallback ?? null}</>;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      sizes={sizes}
      style={{ objectFit: "cover", ...style }}
      className={className}
      onError={() => { setOk(false); onFail?.(); }}
    />
  );
}

/** Their logo in a white tile - the whole tile disappears if the image fails (no empty box). */
function Logo({ src, alt, variants, light }: { src: string; alt: string; variants: Variants; light?: boolean }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  // a white logo (transparent background) goes on a dark tile so it doesn't vanish
  return (
    <motion.div variants={variants} className={`relative mb-3 h-14 w-14 overflow-hidden rounded-2xl shadow-lg ring-2 ring-white/70 ${light ? "bg-[#151515]" : "bg-white"}`}>
      <Image src={src} alt={alt} fill unoptimized sizes="56px" style={{ objectFit: "contain", padding: 6 }} onError={() => setOk(false)} />
    </motion.div>
  );
}

/** One gallery photo + its Google author credit; the whole tile disappears if the photo can't load. */
function GalleryTile({ p, alt, filter, onFail }: { p: { src: string; author: string | null; authorUri: string | null }; alt: string; filter?: string; onFail?: () => void }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <figure className="shrink-0">
      <div className="relative h-32 w-44 overflow-hidden rounded-[var(--r-md)]" style={{ background: "var(--surface2)" }}>
        <SafeImage src={`${p.src}&w=400`} alt={alt} sizes="176px" style={{ filter }} onFail={() => { setFailed(true); onFail?.(); }} />
      </div>
      <figcaption className="mt-1 max-w-[176px] truncate text-[10.5px]" style={{ color: "var(--muted)" }}>
        {p.authorUri ? <a href={p.authorUri} target="_blank" rel="noreferrer">{p.author || "Google user"}</a> : p.author || "Google user"} · Google Maps
      </figcaption>
    </figure>
  );
}

/** Clean placeholder (never a broken image or a stock photo of food they don't serve). */
function Placeholder({ label, accent, dark }: { label: string; accent: string; dark: boolean }) {
  return (
    <div
      aria-hidden
      className="absolute inset-0 flex items-center justify-center"
      style={{
        background: `radial-gradient(120% 90% at 20% 10%, ${accent}55 0%, transparent 55%), radial-gradient(90% 80% at 90% 90%, ${accent}33 0%, transparent 60%), ${dark ? "#1E1B18" : "#EFE7DA"}`,
      }}
    >
      <span className="select-none text-[13px] font-medium uppercase tracking-[0.2em]" style={{ color: dark ? "#ffffff55" : "#00000040" }}>
        {label}
      </span>
    </div>
  );
}

export function RestaurantApp({ doc, live, claimUrl }: { doc: RestaurantDoc; live: LivePlace | null; claimUrl: string }) {
  const t = THEMES[doc.theme?.name] || THEMES.street_grill;
  const L: Required<DemoLabels> = { ...DEFAULT_LABELS, ...(doc.labels || {}) } as Required<DemoLabels>;
  const MODES = (L.modes?.length ? L.modes : DEFAULT_LABELS.modes).map((m) => ({ ...m, Icon: ICONS[m.icon as keyof typeof ICONS] || Store }));
  const accent = doc.theme?.primary || "#C2410C";
  const reduce = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const { scrollY } = useScroll({ container: scroller });
  const heroY = useTransform(scrollY, [0, 400], [0, reduce ? 0 : 90]);

  const [mode, setMode] = useState<Mode>(MODES[0].id);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [sheet, setSheet] = useState<{ key: string; item: MenuItem; category: string } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [activeCat, setActiveCat] = useState(0);
  const [status, setStatus] = useState<{ open: boolean; label: string } | null>(null);
  const [today, setToday] = useState<number | null>(null);

  const cats = doc.menu?.categories || [];
  const currency = doc.pricing?.currency || "AED";
  const name = doc.business.name;
  const photos = live?.photos || [];
  const heroPhoto = photos[0]
    ? { src: `${photos[0].src}&w=1200`, credit: photos[0].author ? `Photo: ${photos[0].author} · Google Maps` : "Photo: Google Maps", uri: photos[0].authorUri }
    : doc.website_photos?.[0]
      ? { src: doc.website_photos[0], credit: "Photo: their website", uri: null }
      : null;
  const featurePhoto = photos[1]
    ? { src: `${photos[1].src}&w=800`, credit: photos[1].author ? `Photo: ${photos[1].author} · Google Maps` : "Photo: Google Maps", uri: photos[1].authorUri }
    : doc.website_photos?.[1]
      ? { src: doc.website_photos[1], credit: "Photo: their website", uri: null }
      : null;
  const gallery = photos.slice(2);
  const [galleryFailed, setGalleryFailed] = useState(0);
  const [heroFailed, setHeroFailed] = useState(false);
  const [featureFailed, setFeatureFailed] = useState(false);

  useEffect(() => {
    const tz = doc.business.timezone || "Asia/Dubai";
    const tick = () => {
      if (live?.hours?.periods?.length) setStatus(openStatus(live.hours.periods, tz));
      setToday(nowIn(tz).day);
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [live, doc.business.timezone]);

  // which menu section is on screen -> active tab
  useEffect(() => {
    const root = scroller.current;
    if (!root || !cats.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActiveCat(Number((vis.target as HTMLElement).dataset.idx));
      },
      { root, rootMargin: "-120px 0px -60% 0px", threshold: 0 },
    );
    sectionRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [cats.length]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(id);
  }, [toast]);

  const goTo = (i: number) => {
    const el = sectionRefs.current[i];
    const root = scroller.current;
    if (!el || !root) return;
    root.scrollTo({ top: el.offsetTop - (tabsRef.current?.offsetHeight || 56) - 8, behavior: reduce ? "auto" : "smooth" });
  };

  const setQty = useCallback((key: string, qty: number) => {
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[key];
      else next[key] = qty;
      return next;
    });
  }, []);

  const lines = useMemo(
    () =>
      Object.entries(cart).map(([key, qty]) => {
        const [ci, ii] = key.split("-").map(Number);
        const item = cats[ci]?.items[ii];
        return { key, qty, item, unit: priceNum(item?.price ?? null) };
      }).filter((l) => l.item),
    [cart, cats],
  );
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const allPriced = lines.every((l) => l.unit != null);
  const total = allPriced ? lines.reduce((s, l) => s + (l.unit || 0) * l.qty, 0) : null;
  const orderText = useMemo(() => {
    const m = MODES.find((x) => x.id === mode)!.label;
    const body = lines.map((l) => `${l.qty} x ${l.item!.name}${l.unit != null ? ` (${fmtMoney(l.unit * l.qty, currency)})` : ""}`).join("\n");
    return `Hi ${name}, ${L.message_intro}\n${body}\n\n${m}${mode === "dinein" ? " - table 12" : ""}${total != null ? `\nTotal: ${fmtMoney(total, currency)}` : ""}`;
  }, [lines, mode, name, total, currency, L.message_intro, MODES]);

  const vars = {
    "--accent": accent,
    "--bg": t.bg,
    "--surface": t.surface,
    "--surface2": t.surface2,
    "--ink": t.ink,
    "--muted": t.muted,
    "--line": t.line,
    "--r-sm": t.radius.sm,
    "--r-md": t.radius.md,
    "--r-lg": t.radius.lg,
    fontFamily: `${t.body}, system-ui, sans-serif`,
  } as React.CSSProperties;
  const head: React.CSSProperties = { fontFamily: `${t.head}, Georgia, serif`, fontWeight: t.headWeight, textTransform: t.headCase, letterSpacing: t.headTracking };
  const priceColor = t.dark ? t.ink : accent;

  const container = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.06, delayChildren: reduce ? 0 : 0.25 } } };
  const child = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.45, ease: EASE } },
  };
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 36 };

  return (
    <MotionConfig reducedMotion="user">
      <div className={`${fontVars} min-h-[100dvh] lg:flex lg:items-center lg:justify-center lg:gap-16 lg:px-10 lg:py-10`} style={{ background: NDT.gradient }}>
        {/* the phone: full screen on mobile, a 390x844 device on desktop */}
        <div
          className="relative mx-auto h-[100dvh] w-full overflow-hidden lg:mx-0 lg:h-[844px] lg:w-[390px] lg:shrink-0 lg:rounded-[44px] lg:border-[10px] lg:border-black lg:shadow-[0_40px_120px_-20px_rgba(0,0,0,0.7)]"
          style={{ ...vars, background: "var(--bg)", color: "var(--ink)" }}
        >
          <div ref={scroller} className="h-full overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* 1. hero */}
            <header className="relative h-[400px] overflow-hidden">
              <motion.div
                className="absolute inset-0"
                style={{ y: heroY }}
                initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: reduce ? 0 : 0.9, ease: EASE }}
              >
                {heroPhoto ? (
                  <SafeImage src={heroPhoto.src} alt={`${name}`} priority sizes="(min-width: 1024px) 390px, 100vw" style={{ filter: t.photo }} fallback={<Placeholder label={doc.business.cuisine || "Restaurant"} accent={accent} dark={t.dark} />} onFail={() => setHeroFailed(true)} />
                ) : (
                  <Placeholder label={doc.business.cuisine || "Restaurant"} accent={accent} dark={t.dark} />
                )}
              </motion.div>
              <div className="absolute inset-0" style={{ background: t.scrim }} />
              <div className="absolute left-4 right-4 top-4 flex items-start justify-between">
                <a
                  href={claimUrl}
                  className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md"
                  style={{ background: "rgba(13,6,48,0.55)", fontFamily: "var(--f-ndt-body)" }}
                >
                  Concept by <span style={{ fontFamily: "var(--f-ndt-head)", fontWeight: 800 }}>Netdevtech</span>
                </a>
                {heroPhoto?.credit && !heroFailed && (
                  <span className="min-w-0 max-w-[45%] rounded-full bg-black/40 px-2 py-1 text-[10px] text-white/90 backdrop-blur-sm">
                    {heroPhoto.uri ? (
                      <a href={heroPhoto.uri} target="_blank" rel="noreferrer" className="block truncate">{heroPhoto.credit}</a>
                    ) : (
                      <span className="block truncate">{heroPhoto.credit}</span>
                    )}
                  </span>
                )}
              </div>
              <motion.div className="absolute inset-x-0 bottom-0 p-5 text-white" variants={container} initial="hidden" animate="show">
                {doc.logo?.url && <Logo src={doc.logo.url} alt={`${name} logo`} variants={child} light={doc.logo.light} />}
                <motion.h1 variants={child} className="text-[34px] leading-[1.02]" style={head}>{name}</motion.h1>
                <motion.p variants={child} className="mt-1.5 text-[14px] text-white/85">
                  {[doc.business.cuisine, doc.business.area].filter(Boolean).join(" · ")}
                </motion.p>
                <motion.div variants={child} className="mt-3 flex flex-wrap items-center gap-2 text-[12px]">
                  {live?.rating != null && (
                    <a href={live.mapsUri || "#"} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 font-semibold text-[#1a1a1a]">
                      <Star className="h-3.5 w-3.5 fill-[#F5B400] text-[#F5B400]" aria-hidden />
                      {live.rating.toFixed(1)}
                      {live.reviewCount != null && <span className="font-normal text-[#555]">· {live.reviewCount.toLocaleString()} Google reviews</span>}
                    </a>
                  )}
                  {!!live?.hours?.periods?.length && (
                  <span className="inline-flex min-h-[26px] min-w-[150px] items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-sm">
                    {status && (
                      <>
                        <span className="relative flex h-2 w-2">
                          {status.open && !reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: NDT.live }} />}
                          <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: status.open ? NDT.live : "#9CA3AF" }} />
                        </span>
                        {status.label}
                      </>
                    )}
                  </span>
                  )}
                </motion.div>
              </motion.div>
            </header>

            <motion.main variants={container} initial="hidden" animate="show" className="relative z-10 -mt-3 rounded-t-[var(--r-lg)] pb-28" style={{ background: "var(--bg)" }}>
              {/* 2. order mode */}
              <motion.section variants={child} className="px-4 pt-5">
                <LayoutGroup id="modes">
                  <div role="tablist" aria-label="Order type" className="grid grid-cols-3 gap-1 rounded-[var(--r-md)] p-1" style={{ background: "var(--surface2)" }}>
                    {MODES.map((m) => {
                      const on = mode === m.id;
                      return (
                        <button key={m.id} role="tab" aria-selected={on} onClick={() => setMode(m.id)} className="relative flex items-center justify-center gap-1.5 rounded-[calc(var(--r-md)-4px)] px-2 py-2.5 text-[13px] font-semibold">
                          {on && <motion.span layoutId="mode-pill" className="absolute inset-0 rounded-[calc(var(--r-md)-4px)] shadow-sm" style={{ background: "var(--surface)" }} transition={spring} />}
                          <m.Icon className="relative h-4 w-4" aria-hidden style={{ color: on ? accent : "var(--muted)" }} />
                          <span className="relative" style={{ color: on ? "var(--ink)" : "var(--muted)" }}>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
                <AnimatePresence mode="wait">
                  <motion.p key={mode} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }} className="mt-2 px-1 text-[12.5px]" style={{ color: "var(--muted)" }}>
                    {MODES.find((m) => m.id === mode)!.note}
                  </motion.p>
                </AnimatePresence>
              </motion.section>

              {/* 3. featured dish */}
              {doc.featured && (
                <motion.section variants={child} className="px-4 pt-5">
                  <button
                    onClick={() => {
                      const ci = cats.findIndex((c) => c.name === doc.featured!.category);
                      const ii = ci >= 0 ? cats[ci].items.findIndex((i) => i.name === doc.featured!.name) : -1;
                      if (ci >= 0 && ii >= 0) setSheet({ key: `${ci}-${ii}`, item: cats[ci].items[ii], category: cats[ci].name });
                    }}
                    className="group relative block w-full overflow-hidden rounded-[var(--r-lg)] text-left"
                    style={{ background: "var(--surface)", boxShadow: t.dark ? "none" : "0 10px 30px -12px rgba(0,0,0,0.18)", border: `1px solid var(--line)` }}
                  >
                    <div className="relative h-44 overflow-hidden">
                      {featurePhoto ? (
                        <SafeImage src={featurePhoto.src} alt={doc.featured.name} sizes="(min-width: 1024px) 360px, 92vw" style={{ filter: t.photo }} className="transition-transform duration-500 group-hover:scale-[1.03]" fallback={<Placeholder label={doc.featured.category} accent={accent} dark={t.dark} />} onFail={() => setFeatureFailed(true)} />
                      ) : (
                        <Placeholder label={doc.featured.category} accent={accent} dark={t.dark} />
                      )}
                      <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white" style={{ background: accent }}>Featured</span>
                      {featurePhoto?.credit && !featureFailed && <span className="absolute bottom-2 right-2 rounded bg-black/45 px-1.5 py-0.5 text-[10px] text-white/90">{featurePhoto.credit}</span>}
                    </div>
                    <div className="flex items-end justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <h2 className="text-[20px] leading-tight" style={head}>{doc.featured.name}</h2>
                        {doc.featured.description && <p className="mt-1 line-clamp-2 text-[13px]" style={{ color: "var(--muted)" }}>{doc.featured.description}</p>}
                      </div>
                      {doc.featured.price && <span className="shrink-0 text-[15px] font-semibold" style={{ color: priceColor }}>{doc.featured.price}</span>}
                    </div>
                  </button>
                </motion.section>
              )}

              {/* 4. sticky tabs + menu */}
              {cats.length > 0 && (
                <motion.div variants={child}>
                  <div ref={tabsRef} className="sticky top-0 z-20 mt-6 border-b px-2 backdrop-blur-md" style={{ background: `color-mix(in srgb, var(--bg) 92%, transparent)`, borderColor: "var(--line)" }}>
                    <LayoutGroup id="tabs">
                      <nav aria-label="Menu sections" className="flex gap-1 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {cats.map((c, i) => {
                          const on = activeCat === i;
                          return (
                            <button key={c.name + i} onClick={() => goTo(i)} className="relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold" aria-current={on}>
                              {on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full" style={{ background: accent }} transition={spring} />}
                              <span className="relative" style={{ color: on ? "#fff" : "var(--muted)" }}>{c.name}</span>
                            </button>
                          );
                        })}
                      </nav>
                    </LayoutGroup>
                  </div>
                  {doc.menu.is_sample && (
                    <p className="mx-4 mt-3 rounded-[var(--r-sm)] px-3 py-2 text-[12px]" style={{ background: "var(--surface2)", color: "var(--muted)" }}>
                      {L.sample_note}
                    </p>
                  )}
                  {cats.map((c, ci) => (
                    <section key={c.name + ci} data-idx={ci} ref={(el) => { sectionRefs.current[ci] = el; }} className="px-4 pt-6" aria-labelledby={`cat-${ci}`}>
                      <h3 id={`cat-${ci}`} className="mb-2 text-[19px]" style={head}>{c.name}</h3>
                      <ul className="divide-y" style={{ borderColor: "var(--line)" }}>
                        {c.items.map((item, ii) => {
                          const key = `${ci}-${ii}`;
                          const qty = cart[key] || 0;
                          return (
                            <li key={key} className="flex items-center gap-3 py-3.5" style={{ borderColor: "var(--line)" }}>
                              <button onClick={() => setSheet({ key, item, category: c.name })} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                                <span aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[var(--r-sm)] text-[18px] font-semibold" style={{ background: `color-mix(in srgb, ${accent} 14%, var(--surface2))`, color: priceColor, ...head }}>
                                  {item.name.charAt(0)}
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-[15px] font-semibold">{item.name}</span>
                                  {item.description && <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-snug" style={{ color: "var(--muted)" }}>{item.description}</span>}
                                  {item.price && <span className="mt-1 block text-[13.5px] font-semibold" style={{ color: priceColor }}>{item.price}</span>}
                                </span>
                              </button>
                              <AddControl qty={qty} accent={accent} onChange={(q) => setQty(key, q)} label={item.name} addWord={L.add} />
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  ))}
                </motion.div>
              )}

              {/* photos */}
              {gallery.length > galleryFailed && (
                <motion.section variants={child} className="pt-8">
                  <h3 className="mb-3 px-4 text-[19px]" style={head}>Photos</h3>
                  <div className="flex gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {gallery.map((p, i) => (
                      <GalleryTile key={i} p={p} alt={`${name} photo ${i + 3}`} filter={t.photo} onFail={() => setGalleryFailed((n) => n + 1)} />
                    ))}
                  </div>
                </motion.section>
              )}

              {/* our branches (owner group) */}
              {(doc.branches?.length || 0) > 1 && (
                <motion.section variants={child} className="px-4 pt-8">
                  <h3 className="mb-2 text-[19px]" style={head}>Our branches</h3>
                  <ul className="overflow-hidden rounded-[var(--r-md)]" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
                    {doc.branches!.map((b, i) => (
                      <li key={i} className="flex items-center justify-between gap-3 border-t px-4 py-3 first:border-t-0" style={{ borderColor: "var(--line)" }}>
                        <span className="min-w-0">
                          <span className="block truncate text-[14px] font-semibold">{b.name}</span>
                          <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>{b.area}{b.current ? " · you are here" : ""}</span>
                        </span>
                        <a href={b.maps} target="_blank" rel="noreferrer" className="shrink-0 text-[12.5px] font-semibold underline" style={{ color: priceColor }}>Map</a>
                      </li>
                    ))}
                  </ul>
                </motion.section>
              )}

              {/* 7. location */}
              {(live?.address || live?.hours) && (
                <motion.section variants={child} className="px-4 pt-8">
                  <div className="rounded-[var(--r-lg)] p-4" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
                    <h3 className="text-[19px]" style={head}>Find us</h3>
                    {live?.address && (
                      <p className="mt-2 flex gap-2 text-[13.5px]"><MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accent }} aria-hidden />{live.address}</p>
                    )}
                    {live?.mapsUri && (
                      <a href={live.mapsUri} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold text-white" style={{ background: accent }}>
                        <Navigation className="h-4 w-4" aria-hidden /> Directions
                      </a>
                    )}
                    {!!live?.hours?.weekdayText?.length && (
                      <div className="mt-4 border-t pt-3" style={{ borderColor: "var(--line)" }}>
                        <p className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}><Clock className="h-3.5 w-3.5" aria-hidden /> Opening hours</p>
                        <table className="w-full text-[13px]">
                          <tbody>
                            {live.hours.weekdayText.map((row, i) => {
                              const [day, ...rest] = row.split(": ");
                              const isToday = today != null && (i + 1) % 7 === today; // Google lists Monday first
                              return (
                                <tr key={row} style={{ fontWeight: isToday ? 600 : 400, color: isToday ? "var(--ink)" : "var(--muted)" }}>
                                  <td className="py-0.5 pr-3">{day}</td>
                                  <td className="py-0.5 text-right">{rest.join(": ")}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </motion.section>
              )}

              {/* 8. reviews */}
              {!!live?.reviews?.length && (
                <motion.section variants={child} className="pt-8">
                  <div className="mb-3 flex items-baseline justify-between px-4">
                    <h3 className="text-[19px]" style={head}>What guests say</h3>
                    <span className="text-[11px]" style={{ color: "var(--muted)" }}>Reviews from Google Maps</span>
                  </div>
                  <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {live.reviews.map((r, i) => (
                      <figure key={i} className="w-[280px] shrink-0 snap-start rounded-[var(--r-md)] p-4" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
                        <div className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, k) => <Star key={k} aria-hidden className="h-3.5 w-3.5" style={{ color: "#F5B400", fill: k < r.rating ? "#F5B400" : "transparent" }} />)}
                        </div>
                        <blockquote className="mt-2 line-clamp-5 text-[13.5px] leading-relaxed">{r.text}</blockquote>
                        <figcaption className="mt-3 flex items-center gap-2 text-[12px]" style={{ color: "var(--muted)" }}>
                          {r.authorPhoto && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={r.authorPhoto} alt="" width={24} height={24} className="h-6 w-6 rounded-full" loading="lazy" referrerPolicy="no-referrer" />
                          )}
                          <span className="min-w-0 truncate">
                            {r.authorUri ? <a href={r.authorUri} target="_blank" rel="noreferrer" className="font-semibold" style={{ color: "var(--ink)" }}>{r.author}</a> : <span className="font-semibold">{r.author}</span>}
                            {r.when && ` · ${r.when}`}
                          </span>
                          {r.reviewUri && <a href={r.reviewUri} target="_blank" rel="noreferrer" className="ml-auto shrink-0 underline">Google</a>}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </motion.section>
              )}

              {/* 9. footer */}
              <motion.footer variants={child} className="mt-10 px-4 pb-6 text-center text-[12px]" style={{ color: "var(--muted)" }}>
                <a href={claimUrl} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-semibold text-white" style={{ background: NDT.primary, fontFamily: "var(--f-ndt-body)" }}>
                  Concept by <span style={{ fontFamily: "var(--f-ndt-head)", fontWeight: 800 }}>Netdevtech</span> · Claim this site
                </a>
                <p className="mt-3 leading-relaxed">
                  Menu: {doc.menu.is_sample ? "sample" : "from their website"}. Rating, hours, photos and reviews: Google Maps.
                </p>
              </motion.footer>
            </motion.main>
          </div>

          {/* cart bar */}
          <AnimatePresence>
            {count > 0 && !cartOpen && (
              <motion.button
                key="cartbar"
                initial={{ y: 96 }}
                animate={{ y: 0 }}
                exit={{ y: 96 }}
                transition={spring}
                onClick={() => setCartOpen(true)}
                className="absolute inset-x-3 bottom-3 z-30 flex items-center justify-between rounded-[var(--r-md)] px-4 py-3.5 text-white shadow-xl"
                style={{ background: accent }}
              >
                <span className="flex items-center gap-2 text-[14px] font-semibold">
                  <motion.span key={count} initial={{ scale: reduce ? 1 : 1.35 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }} className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white/25 px-1.5 text-[12px]">
                    {count}
                  </motion.span>
                  {L.view_cart}
                </span>
                {total != null && <span className="text-[14px] font-semibold">{fmtMoney(total, currency)}</span>}
              </motion.button>
            )}
          </AnimatePresence>

          {/* 5. item sheet */}
          <Sheet open={!!sheet} onClose={() => setSheet(null)} spring={spring} label={sheet?.item.name || "Item"}>
            {sheet && (
              <ItemSheetBody
                key={sheet.key}
                item={sheet.item}
                category={sheet.category}
                head={head}
                accent={accent}
                priceColor={priceColor}
                initial={cart[sheet.key] || 1}
                addLabel={L.add_to_cart}
                onAdd={(q) => {
                  setQty(sheet.key, q);
                  setSheet(null);
                }}
              />
            )}
          </Sheet>

          {/* 6. cart sheet */}
          <Sheet open={cartOpen} onClose={() => setCartOpen(false)} spring={spring} label={L.cart_title}>
            <div className="px-5 pb-6">
              <h2 className="text-[22px]" style={head}>{L.cart_title}</h2>
              <p className="mt-0.5 text-[12.5px]" style={{ color: "var(--muted)" }}>{MODES.find((m) => m.id === mode)!.label}{mode === "dinein" ? " · table 12 (from the QR code)" : ""}</p>
              <ul className="mt-3 divide-y" style={{ borderColor: "var(--line)" }}>
                {lines.map((l) => (
                  <li key={l.key} className="flex items-center justify-between gap-3 py-3" style={{ borderColor: "var(--line)" }}>
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold">{l.item!.name}</span>
                      {l.unit != null && <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>{fmtMoney(l.unit * l.qty, currency)}</span>}
                    </span>
                    <AddControl qty={l.qty} accent={accent} onChange={(q) => setQty(l.key, q)} label={l.item!.name} addWord={L.add} />
                  </li>
                ))}
              </ul>
              {total != null && (
                <div className="mt-2 flex justify-between border-t pt-3 text-[15px] font-semibold" style={{ borderColor: "var(--line)" }}>
                  <span>Total</span><span>{fmtMoney(total, currency)}</span>
                </div>
              )}
              <pre className="mt-4 max-h-28 overflow-auto whitespace-pre-wrap rounded-[var(--r-sm)] p-3 text-[11.5px] leading-relaxed" style={{ background: "var(--surface2)", color: "var(--muted)", fontFamily: "inherit" }}>{orderText}</pre>
              <button
                onClick={() => {
                  setCartOpen(false);
                  setToast(L.toast);
                }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-[var(--r-md)] py-3.5 text-[15px] font-semibold text-white"
                style={{ background: "#128C4A" }}
                disabled={!lines.length}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.2-1.6-1.2-3s.8-2.2 1-2.5c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.7-.1 1.2Z" /></svg>
                {L.cta}
              </button>
              {doc.business.whatsapp && (
                <p className="mt-2 text-center text-[11.5px]" style={{ color: "var(--muted)" }}>
                  Goes to {name}&apos;s WhatsApp {fmtPhone(doc.business.whatsapp)} in the live version (this demo doesn&apos;t send anything).
                </p>
              )}
            </div>
          </Sheet>

          {/* toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
                className="absolute inset-x-4 top-4 z-50 flex items-center gap-2 rounded-[var(--r-md)] px-4 py-3 text-[13px] font-medium text-white shadow-xl"
                style={{ background: NDT.ink, fontFamily: "var(--f-ndt-body)" }}
              >
                <Check className="h-4 w-4 shrink-0" style={{ color: NDT.live }} aria-hidden /> {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <OwnerPanel name={name} claimUrl={claimUrl} pricing={doc.pricing} title={L.owner_title} points={L.owner_points} />
      </div>
    </MotionConfig>
  );
}

/** "+ Add" that morphs into a "- 1 +" stepper. */
function AddControl({ qty, accent, onChange, label, addWord = "Add" }: { qty: number; accent: string; onChange: (q: number) => void; label: string; addWord?: string }) {
  return (
    <motion.div layout className="shrink-0 overflow-hidden rounded-full" style={{ background: qty ? accent : "transparent", border: qty ? "none" : `1.5px solid ${accent}` }} transition={{ type: "spring", stiffness: 500, damping: 34 }}>
      <AnimatePresence mode="popLayout" initial={false}>
        {qty === 0 ? (
          <motion.button key="add" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => onChange(1)} className="flex h-9 items-center gap-1 px-3.5 text-[13px] font-semibold" style={{ color: accent }} aria-label={`Add ${label}`}>
            <Plus className="h-4 w-4" aria-hidden /> {addWord}
          </motion.button>
        ) : (
          <motion.div key="step" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-9 items-center text-white">
            <button onClick={() => onChange(qty - 1)} className="flex h-9 w-9 items-center justify-center" aria-label={`Remove one ${label}`}><Minus className="h-4 w-4" aria-hidden /></button>
            <motion.span key={qty} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="min-w-5 text-center text-[14px] font-semibold" aria-live="polite">{qty}</motion.span>
            <button onClick={() => onChange(qty + 1)} className="flex h-9 w-9 items-center justify-center" aria-label={`Add one more ${label}`}><Plus className="h-4 w-4" aria-hidden /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Sheet({ open, onClose, children, spring, label }: { open: boolean; onClose: () => void; children: React.ReactNode; spring: object; label: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className="absolute inset-0 z-40" role="dialog" aria-modal="true" aria-label={label}>
          <motion.div className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="absolute inset-x-0 bottom-0 max-h-[88%] overflow-y-auto rounded-t-[var(--r-lg)] shadow-2xl"
            style={{ background: "var(--surface)", color: "var(--ink)" }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={spring}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-center pb-1 pt-2.5" style={{ background: "var(--surface)" }}>
              <span className="h-1.5 w-10 rounded-full" style={{ background: "var(--line)" }} />
              <button onClick={onClose} className="absolute right-3 top-2 rounded-full p-1.5" aria-label="Close"><X className="h-5 w-5" aria-hidden /></button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function ItemSheetBody({ item, category, head, accent, priceColor, initial, onAdd, addLabel = "Add to order" }: { item: MenuItem; category: string; head: React.CSSProperties; accent: string; priceColor: string; initial: number; onAdd: (q: number) => void; addLabel?: string }) {
  const [q, setQ] = useState(initial);
  const unit = priceNum(item.price);
  const cur = item.price ? item.price.replace(/[\d.\s]+$/, "").trim() || "AED" : "AED";
  return (
    <div className="px-5 pb-6 pt-1">
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>{category}</p>
      <h2 className="mt-1 text-[24px] leading-tight" style={head}>{item.name}</h2>
      {item.description && <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>{item.description}</p>}
      {item.price && <p className="mt-3 text-[17px] font-semibold" style={{ color: priceColor }}>{item.price}</p>}
      <div className="mt-6 flex items-center gap-3">
        <div className="flex items-center rounded-full" style={{ background: "var(--surface2)" }}>
          <button onClick={() => setQ(Math.max(1, q - 1))} className="flex h-11 w-11 items-center justify-center" aria-label="Fewer"><Minus className="h-4 w-4" aria-hidden /></button>
          <span className="min-w-6 text-center text-[15px] font-semibold" aria-live="polite">{q}</span>
          <button onClick={() => setQ(q + 1)} className="flex h-11 w-11 items-center justify-center" aria-label="More"><Plus className="h-4 w-4" aria-hidden /></button>
        </div>
        <button onClick={() => onAdd(q)} className="flex h-11 flex-1 items-center justify-between rounded-full px-5 text-[14px] font-semibold text-white" style={{ background: accent }}>
          <span>{addLabel}</span>
          {unit != null && <span>{fmtMoney(unit * q, cur)}</span>}
        </button>
      </div>
    </div>
  );
}

function OwnerPanel({ name, claimUrl, pricing, title, points }: { name: string; claimUrl: string; pricing: RestaurantDoc["pricing"]; title: string; points: [string, string][] }) {
  return (
    <aside className="hidden max-w-[400px] text-white lg:block" style={{ fontFamily: "var(--f-ndt-body)" }}>
      <p className="text-[12px] font-semibold uppercase tracking-[0.18em]" style={{ color: NDT.violet }}>For the owner</p>
      <h2 className="mt-3 text-[34px] leading-[1.08]" style={{ fontFamily: "var(--f-ndt-head)", fontWeight: 800, letterSpacing: "-0.03em" }}>
        {title.replace("{name}", name)}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-white/70">What this gives you:</p>
      <ul className="mt-4 space-y-3.5">
        {points.map(([h, b]) => (
          <li key={h} className="flex gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ background: "rgba(124,77,255,0.25)" }}>
              <Check className="h-3.5 w-3.5" style={{ color: NDT.live }} aria-hidden />
            </span>
            <span>
              <span className="block text-[15px] font-bold">{h}</span>
              <span className="block text-[13.5px] text-white/65">{b}</span>
            </span>
          </li>
        ))}
      </ul>
      {pricing?.claim_price != null && (
        <p className="mt-6 text-[14px] text-white/80">
          {pricing.currency} {pricing.claim_price.toLocaleString()} for the first year
        </p>
      )}
      <a href={claimUrl} className="mt-7 inline-flex items-center justify-center rounded-full px-7 py-3.5 text-[15px] font-bold text-white transition hover:brightness-110" style={{ background: NDT.primary, boxShadow: "0 12px 30px -8px rgba(79,20,238,0.6)" }}>
        Claim this site
      </a>
      <p className="mt-4 text-[12.5px] text-white/50">
        Concept by <span style={{ fontFamily: "var(--f-ndt-head)", fontWeight: 800 }}>Netdevtech</span> · netdevtech.io
      </p>
    </aside>
  );
}
