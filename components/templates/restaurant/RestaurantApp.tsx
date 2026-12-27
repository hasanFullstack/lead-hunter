"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence, LayoutGroup, LazyMotion, MotionConfig, m, useReducedMotion, useScroll, useTransform,
} from "framer-motion";
import { CalendarCheck, Check, Clock, Home, MapPin, Minus, Navigation, Plus, QrCode, ShoppingBag, Sparkles, Star, Store, Truck, X } from "lucide-react";
import type { DemoLabels, LivePlace, MenuItem, RestaurantDoc } from "@/lib/types";
import { STOCK_PHOTOS } from "@/lib/stockPhotos";
import { fontVars } from "./fonts";
import { NDT, THEMES } from "./themes";
import { openStatus, nowIn } from "./hours";
import { DishIcon, dishIconFor, heroIcons } from "./dishIcons";

const loadFeatures = () => import("./motionFeatures").then((r) => r.default);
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
  sample_note: "Sample menu and sample prices - your real menu, prices and photos go here.",
  real_menu_note: "Menu from your website",
  owner_title: "This could be {name}'s own ordering site.",
  owner_points: [
    ["Your own ordering", "0% commission - orders come to you, not an app"],
    ["WhatsApp orders", "Every order lands straight in your WhatsApp"],
    ["QR dine-in", "Guests scan the table QR and order from their phone"],
    ["Your real menu", "Your dishes, prices, photos and opening hours"],
  ],
};

const fmtPhone = (e164: string) => e164.replace(/^\+971(5\d)(\d{3})(\d{4})$/, "+971 $1 $2 $3").replace(/^\+971(\d)(\d{3})(\d{4})$/, "+971 $1 $2 $3");
const priceNum = (p: string | null) => (p ? Number((p.match(/\d+(?:\.\d+)?/) || ["0"])[0]) : null);
const fmtMoney = (n: number, cur: string) => `${cur} ${Number.isInteger(n) ? n : n.toFixed(2)}`;
/** 'City kabab' -> 'City Kabab'; names with their own styling (McDonald's, BBQ) are left alone. */
const SMALL = new Set(["and", "of", "the", "by", "in", "at", "on", "de", "di", "da", "del", "la", "le", "bin", "w", "n"]);
const titleCase = (s: string) => {
  const w = s.split(" ");
  if (!w.some((x) => /^[A-Z]/.test(x)) || !w.some((x) => /^[a-z]{2,}$/.test(x))) return s;
  return w.map((x, i) => (/^[a-z]{2,}$/.test(x) && !(i && SMALL.has(x)) ? x[0].toUpperCase() + x.slice(1) : x)).join(" ");
};
/** Blend two #rrggbb colours (t = share of b). */
const mixHex = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(/^#[0-9a-f]{6}$/i.test(a) ? a : "#C2410C"), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
const wa = (num: string, text: string) => `https://wa.me/${num}?text=${encodeURIComponent(text)}`;

type Flight = { id: number; icon: string; x: number; y: number; tx: number; ty: number };

export function RestaurantApp({ doc, live, claimUrl, demoUrl, ndtWhatsapp }: { doc: RestaurantDoc; live: LivePlace | null; claimUrl: string; demoUrl: string; ndtWhatsapp: string }) {
  const t = THEMES[doc.theme?.name] || THEMES.street_grill;
  const beauty = doc.theme?.name === "beauty";
  const L: Required<DemoLabels> = { ...DEFAULT_LABELS, ...(doc.labels || {}) } as Required<DemoLabels>;
  const MODES = (L.modes?.length ? L.modes : DEFAULT_LABELS.modes).map((x) => ({ ...x, Icon: ICONS[x.icon as keyof typeof ICONS] || Store }));
  const accent = doc.theme?.primary || "#C2410C";
  const reduce = useReducedMotion();
  const phone = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll({ container: scroller });
  const floatY = useTransform(scrollY, [0, 320], [0, reduce ? 0 : 70]);
  const heroFade = useTransform(scrollY, [0, 260], [1, reduce ? 1 : 0.35]);

  const [mode, setMode] = useState<string>(MODES[0].id);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [sheet, setSheet] = useState<{ key: string; item: MenuItem; category: string } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [activeCat, setActiveCat] = useState(0);
  const [status, setStatus] = useState<{ open: boolean; label: string } | null>(null);
  const [today, setToday] = useState<number | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [bump, setBump] = useState(0);

  const cats = doc.menu?.categories || [];
  const currency = doc.pricing?.currency || "AED";
  const name = titleCase(doc.business.name);
  const cuisine = doc.business.cuisine || "";
  const useStock = doc.menu_images === "stock";
  const iconOf = useCallback((item: { name: string }, category: string) => dishIconFor(item.name, category, cuisine, beauty), [cuisine, beauty]);
  const floating = useMemo(
    () => heroIcons(cuisine, cats.flatMap((c) => c.items.map((i) => ({ name: i.name, category: c.name }))), beauty),
    [cats, cuisine, beauty],
  );
  const photos = live?.photos || [];
  // dish cards only ever show the dish icon (or a licensed sample food photo): website and Google
  // photos can be interiors, staff or logos, so they never go on a dish
  const gallery = photos.slice(2);
  const ownerTitle = L.owner_title.replace("{name}", name);
  const claimHref = ndtWhatsapp
    ? wa(ndtWhatsapp, `Hi Netdevtech, I'd like to claim the ordering site you made for ${name}: ${demoUrl}`)
    : claimUrl;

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

  // scroll-spy: the section under the sticky tabs is the active tab
  useEffect(() => {
    const root = scroller.current;
    if (!root || !cats.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) setActiveCat(Number((vis.target as HTMLElement).dataset.idx));
      },
      { root, rootMargin: "-110px 0px -55% 0px", threshold: 0 },
    );
    sectionRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [cats.length]);

  // one observer reveals every menu card as it scrolls in (CSS does the animation)
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const els = root.querySelectorAll("[data-reveal]");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("ndt-shown"); io.unobserve(e.target); }
    }, { root, rootMargin: "0px 0px -30px 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [cats.length]);

  // keep the active tab visible in the tab strip
  useEffect(() => {
    const strip = tabsRef.current?.querySelector("nav");
    const btn = strip?.children[activeCat] as HTMLElement | undefined;
    if (strip && btn) strip.scrollTo({ left: btn.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
  }, [activeCat, reduce]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(id);
  }, [toast]);

  // desktop only: a light 3D tilt on the hero icons, CSS transforms only
  useEffect(() => {
    const el = heroRef.current;
    if (!el || reduce || !window.matchMedia("(hover: hover) and (min-width: 1024px)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
      el.style.setProperty("--rx", `${-((e.clientY - r.top) / r.height - 0.5) * 8}deg`);
    };
    const leave = () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [reduce]);

  const goTo = (i: number) => {
    const el = sectionRefs.current[i];
    const root = scroller.current;
    if (!el || !root) return;
    root.scrollTo({ top: el.offsetTop - (tabsRef.current?.offsetHeight || 56) - 4, behavior: reduce ? "auto" : "smooth" });
  };

  const setQty = useCallback((key: string, qty: number) => {
    setCart((c) => {
      const next = { ...c };
      if (qty <= 0) delete next[key];
      else next[key] = qty;
      return next;
    });
  }, []);

  /** Add with the fly-to-cart animation from the element that was tapped. */
  const addFrom = (key: string, qty: number, icon: string, from: Element | null) => {
    const prev = cart[key] || 0;
    setQty(key, qty);
    if (qty <= prev) return;
    const box = phone.current?.getBoundingClientRect();
    const src = from?.getBoundingClientRect();
    if (reduce || !box || !src) { setBump((b) => b + 1); return; }
    const id = Date.now() + Math.random();
    setFlights((f) => [...f, {
      id, icon,
      x: src.left - box.left + src.width / 2 - 22, y: src.top - box.top + src.height / 2 - 22,
      tx: 22, ty: box.height - 58,
    }]);
  };

  const lines = useMemo(
    () => Object.entries(cart).map(([key, qty]) => {
      const [ci, ii] = key.split("-").map(Number);
      const item = cats[ci]?.items[ii];
      return { key, qty, item, category: cats[ci]?.name || "", unit: priceNum(item?.price ?? null) };
    }).filter((l) => l.item),
    [cart, cats],
  );
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const allPriced = lines.length > 0 && lines.every((l) => l.unit != null);
  const total = allPriced ? lines.reduce((s, l) => s + (l.unit || 0) * l.qty, 0) : null;
  const modeLabel = MODES.find((x) => x.id === mode)!.label;
  const orderText = useMemo(() => {
    const body = lines.map((l) => `${l.qty} x ${l.item!.name}${l.unit != null ? ` (${fmtMoney(l.unit * l.qty, currency)})` : ""}`).join("\n");
    return `Sample order from the ${name} demo:\n${L.message_intro}\n${body}\n\n${modeLabel}${mode === "dinein" ? " - table 12" : ""}${total != null ? `\nTotal: ${fmtMoney(total, currency)}` : ""}`;
  }, [lines, mode, modeLabel, name, total, currency, L.message_intro]);

  const vars = {
    "--accent": accent, "--bg": t.bg, "--surface": t.surface, "--surface2": t.surface2, "--ink": t.ink,
    "--muted": t.muted, "--line": t.line, "--r-sm": t.radius.sm, "--r-md": t.radius.md, "--r-lg": t.radius.lg,
    "--tile": `linear-gradient(145deg, color-mix(in srgb, ${accent} 26%, ${t.surface2}) 0%, color-mix(in srgb, ${accent} 9%, ${t.surface}) 100%)`,
    fontFamily: `var(--f-ndt-body), system-ui, sans-serif`,
  } as React.CSSProperties;
  const head: React.CSSProperties = { fontFamily: "var(--f-ndt-head), system-ui, sans-serif", fontWeight: 800, letterSpacing: "-0.02em" };
  const priceColor = t.dark ? t.ink : accent;
  // accent used as TEXT/outline: on dark themes a light tint, so it passes 4.5:1 on dark cards
  const accentText = t.dark ? mixHex(accent, "#ffffff", 0.62) : accent;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 36 };
  const cardShadow = t.dark ? "0 1px 0 rgba(255,255,255,0.04) inset" : "0 8px 24px -14px rgba(20,14,8,0.28)";

  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        <style>{CSS}</style>
        <div className={`${fontVars} min-h-[100dvh] lg:flex lg:items-center lg:justify-center lg:gap-16 lg:px-10 lg:py-10`} style={{ background: NDT.gradient }}>
          <div
            ref={phone}
            className="relative mx-auto h-[100dvh] w-full overflow-hidden lg:mx-0 lg:h-[844px] lg:w-[390px] lg:shrink-0 lg:rounded-[44px] lg:border-[10px] lg:border-black lg:shadow-[0_40px_120px_-20px_rgba(0,0,0,0.7)]"
            style={{ ...vars, background: "var(--bg)", color: "var(--ink)" }}
          >
            <div ref={scroller} className="h-full overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {/* hero: animated brand gradient, floating dish illustrations, name animates in */}
              <header ref={heroRef} className="relative h-[360px] overflow-hidden text-white" style={{ ["--a" as string]: accent, background: accent }}>
                <div aria-hidden className="ndt-hero absolute -inset-1/2" />
                <m.div aria-hidden className="ndt-tilt absolute inset-0" style={{ y: floatY, opacity: heroFade }}>
                  {floating.map((k, i) => (
                    <span key={k} className={`ndt-float ndt-float-${i} absolute flex items-center justify-center rounded-[22px] bg-white/15 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.45)] ring-1 ring-white/25`}>
                      <DishIcon name={k} className="h-[70%] w-[70%]" />
                    </span>
                  ))}
                </m.div>
                <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.42) 100%)" }} />
                <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
                  <a href={claimHref} target={ndtWhatsapp ? "_blank" : undefined} rel="noreferrer" className="ndt-in rounded-full bg-black/30 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md">
                    Concept by <span style={{ fontFamily: "var(--f-ndt-head)", fontWeight: 800 }}>Netdevtech</span>
                  </a>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 pb-8">
                  {(doc.logo?.data || doc.logo?.url) && <Logo src={(doc.logo!.data || doc.logo!.url)!} alt={`${name} logo`} light={doc.logo!.light} />}
                  <h1 className="text-[34px] leading-[1.04]" style={head}>
                    {name.split(" ").map((w, i) => (
                      <span key={i} className="ndt-word inline-block" style={{ animationDelay: `${0.08 + i * 0.07}s` }}>{w}&nbsp;</span>
                    ))}
                  </h1>
                  <p className="ndt-in mt-1 text-[14px] text-white/85" style={{ animationDelay: "0.3s" }}>
                    {[cuisine, doc.business.area].filter(Boolean).join(" · ")}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]">
                    {live?.rating != null && (
                      <a href={live.mapsUri || "#"} target="_blank" rel="noreferrer" className="ndt-badge inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-semibold text-[#1a1a1a] shadow-sm" style={{ animationDelay: "0.42s" }}>
                        <Star className="h-3.5 w-3.5 fill-[#F5B400] text-[#F5B400]" aria-hidden />
                        {live.rating.toFixed(1)}
                        {live.reviewCount != null && <span className="font-normal text-[#555]">· {live.reviewCount.toLocaleString()} Google reviews</span>}
                      </a>
                    )}
                    {!!live?.hours?.periods?.length && status && (
                      <span className="ndt-badge inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 backdrop-blur-sm" style={{ animationDelay: "0.52s" }}>
                        <span className="relative flex h-2 w-2">
                          {status.open && <span className="ndt-ping absolute inline-flex h-full w-full rounded-full" style={{ background: NDT.live }} />}
                          <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: status.open ? NDT.live : "#9CA3AF" }} />
                        </span>
                        {status.label}
                      </span>
                    )}
                  </div>
                </div>
              </header>

              <main className="relative z-10 -mt-5 rounded-t-[24px] pb-28" style={{ background: "var(--bg)" }}>
                {/* order mode: animated switch; dine-in shows the QR card */}
                <section className="ndt-in px-4 pt-5" style={{ animationDelay: "0.2s" }}>
                  <LayoutGroup id="modes">
                    <div role="tablist" aria-label="Order type" className="grid grid-cols-3 gap-1 rounded-[16px] p-1" style={{ background: "var(--surface2)" }}>
                      {MODES.map((x) => {
                        const on = mode === x.id;
                        return (
                          <button key={x.id} role="tab" aria-selected={on} onClick={() => setMode(x.id)} className="relative flex items-center justify-center gap-1.5 rounded-[12px] px-2 py-2.5 text-[13px] font-semibold">
                            {on && <m.span layoutId="mode-pill" className="absolute inset-0 rounded-[12px]" style={{ background: "var(--surface)", boxShadow: "0 4px 14px -6px rgba(0,0,0,0.25)" }} transition={spring} />}
                            <x.Icon className="relative h-4 w-4" aria-hidden style={{ color: on ? accent : "var(--muted)" }} />
                            <span className="relative" style={{ color: on ? "var(--ink)" : "var(--muted)" }}>{x.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </LayoutGroup>
                  <AnimatePresence mode="wait" initial={false}>
                    <m.p key={mode} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }} className="mt-2 px-1 text-[12.5px]" style={{ color: "var(--muted)" }}>
                      {MODES.find((x) => x.id === mode)!.note}
                    </m.p>
                  </AnimatePresence>
                  <AnimatePresence initial={false}>
                    {mode === "dinein" && (
                      <m.div key="qr" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: reduce ? 0 : 0.35, ease: EASE }} className="overflow-hidden">
                        <QrCard seed={doc.slug} accent={accent} label={accentText} name={name} />
                      </m.div>
                    )}
                  </AnimatePresence>
                </section>

                {/* featured */}
                {doc.featured && (() => {
                  const ci = cats.findIndex((c) => c.name === doc.featured!.category);
                  const ii = ci >= 0 ? cats[ci].items.findIndex((i) => i.name === doc.featured!.name) : -1;
                  const key = ci >= 0 && ii >= 0 ? `${ci}-${ii}` : null;
                  const icon = iconOf(doc.featured, doc.featured.category);
                  return (
                    <section className="ndt-in px-4 pt-5" style={{ animationDelay: "0.28s" }}>
                      <div className="overflow-hidden rounded-[20px]" style={{ background: "var(--surface)", boxShadow: cardShadow, border: "1px solid var(--line)" }}>
                        <button className="relative block h-40 w-full overflow-hidden text-left" style={{ background: "var(--tile)" }} onClick={() => key && setSheet({ key, item: cats[ci].items[ii], category: cats[ci].name })} aria-label={`${doc.featured.name} details`}>
                          {useStock && STOCK_PHOTOS[icon] ? (
                            <SafeImage src={STOCK_PHOTOS[icon]!.src} alt="" sizes="(min-width: 1024px) 360px, 92vw" fallback={<DishIcon name={icon} className="ndt-bob absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2" />} />
                          ) : (
                            <DishIcon name={icon} className="ndt-bob absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2" />
                          )}
                          <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[12px] font-bold text-white" style={{ background: accent }}>Featured</span>
                        </button>
                        <div className="flex items-end justify-between gap-3 p-4">
                          <div className="min-w-0">
                            <h2 className="text-[19px] leading-tight" style={head}>{doc.featured.name}</h2>
                            {doc.featured.description && <p className="mt-1 line-clamp-2 text-[13px]" style={{ color: "var(--muted)" }}>{doc.featured.description}</p>}
                            <p className="mt-1.5 text-[14px] font-bold" style={{ color: doc.featured.price ? priceColor : "var(--muted)" }}>{doc.featured.price || ""}</p>
                          </div>
                          {key && <AddControl qty={cart[key] || 0} accent={accent} ink={accentText} label={doc.featured.name} addWord={L.add} onChange={(q, el) => addFrom(key, q, icon, el)} />}
                        </div>
                      </div>
                    </section>
                  );
                })()}

                {/* sticky tabs with animated underline + scroll-spy */}
                {cats.length > 0 && (
                  <>
                    <div ref={tabsRef} className="sticky top-0 z-20 mt-6 border-b backdrop-blur-md" style={{ background: "color-mix(in srgb, var(--bg) 90%, transparent)", borderColor: "var(--line)" }}>
                      <LayoutGroup id="tabs">
                        <nav aria-label="Menu sections" className="flex gap-5 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                          {cats.map((c, i) => {
                            const on = activeCat === i;
                            return (
                              <button key={c.name + i} onClick={() => goTo(i)} className="relative shrink-0 whitespace-nowrap py-3.5 text-[14px] font-semibold transition-colors" aria-current={on} style={{ color: on ? "var(--ink)" : "var(--muted)" }}>
                                {c.name}
                                {on && <m.span layoutId="tab-line" className="absolute inset-x-0 -bottom-px h-[3px] rounded-full" style={{ background: accent }} transition={spring} />}
                              </button>
                            );
                          })}
                        </nav>
                      </LayoutGroup>
                    </div>
                    <p className="mx-4 mt-4 flex items-center gap-2 rounded-[12px] px-3 py-2 text-[12px]" style={{ background: "var(--surface2)", color: "var(--muted)" }}>
                      <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: accentText }} aria-hidden /> {doc.menu.is_sample ? L.sample_note : L.real_menu_note}
                    </p>
                    {cats.map((c, ci) => (
                      <section key={c.name + ci} data-idx={ci} ref={(el) => { sectionRefs.current[ci] = el; }} className="px-4 pt-6" aria-labelledby={`cat-${ci}`}>
                        <h3 id={`cat-${ci}`} className="mb-3 text-[19px]" style={head}>{c.name}</h3>
                        <ul className="grid grid-cols-2 gap-3">
                          {c.items.map((item, ii) => {
                            const key = `${ci}-${ii}`;
                            const icon = iconOf(item, c.name);
                            const stock = useStock ? STOCK_PHOTOS[icon] : undefined;
                            return (
                              <li
                                key={key}
                                data-reveal
                                className={`ndt-card ${ii % 2 ? "ndt-card-r" : ""} flex flex-col overflow-hidden rounded-[18px]`}
                                style={{ background: "var(--surface)", boxShadow: cardShadow, border: "1px solid var(--line)", transitionDelay: `${(ii % 2) * 60}ms` }}
                              >
                                <button onClick={() => setSheet({ key, item, category: c.name })} className="relative block aspect-[4/3] w-full overflow-hidden" style={{ background: "var(--tile)" }} aria-label={`${item.name} details`}>
                                  {stock ? (
                                    <>
                                      <SafeImage src={stock.src} alt="" sizes="180px" fallback={<DishIcon name={icon} className="absolute inset-[14%] h-[72%] w-[72%]" />} />
                                      <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/45 px-1.5 py-0.5 text-[12px] text-white">sample photo</span>
                                    </>
                                  ) : (
                                    <DishIcon name={icon} className="absolute inset-[14%] h-[72%] w-[72%]" />
                                  )}
                                </button>
                                <div className="flex flex-1 flex-col p-3">
                                  <button onClick={() => setSheet({ key, item, category: c.name })} className="text-left">
                                    <span className="line-clamp-2 text-[14px] font-bold leading-snug" style={{ fontFamily: "var(--f-ndt-head)" }}>{item.name}</span>
                                    {item.description && <span className="mt-1 line-clamp-2 block text-[12px] leading-snug" style={{ color: "var(--muted)" }}>{item.description}</span>}
                                  </button>
                                  <div className="mt-auto flex items-center justify-between gap-1 pt-2.5">
                                    <span className="text-[13px] font-bold" style={{ color: item.price ? priceColor : "var(--muted)" }}>{item.price || ""}</span>
                                    <AddControl compact qty={cart[key] || 0} accent={accent} ink={accentText} label={item.name} addWord={L.add} onChange={(q, el) => addFrom(key, q, icon, el)} />
                                  </div>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    ))}
                  </>
                )}

                {/* Google photos (only when photos/reviews are switched on) */}
                {gallery.length > 0 && (
                  <section className="pt-8">
                    <h3 className="mb-3 px-4 text-[19px]" style={head}>Photos</h3>
                    <div className="flex gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {gallery.map((p, i) => (
                        <figure key={i} className="shrink-0">
                          <div className="relative h-32 w-44 overflow-hidden rounded-[16px]" style={{ background: "var(--surface2)" }}>
                            <SafeImage src={`${p.src}&w=400`} alt={`${name} photo ${i + 3}`} sizes="176px" />
                          </div>
                          <figcaption className="mt-1 max-w-[176px] truncate text-[12px]" style={{ color: "var(--muted)" }}>{p.author || "Google user"} · Google Maps</figcaption>
                        </figure>
                      ))}
                    </div>
                  </section>
                )}

                {(doc.branches?.length || 0) > 1 && (
                  <section className="px-4 pt-8">
                    <h3 className="mb-3 text-[19px]" style={head}>Our branches</h3>
                    <ul className="overflow-hidden rounded-[18px]" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
                      {doc.branches!.map((b, i) => (
                        <li key={i} className="flex items-center justify-between gap-3 border-t px-4 py-3 first:border-t-0" style={{ borderColor: "var(--line)" }}>
                          <span className="min-w-0">
                            <span className="block truncate text-[14px] font-semibold">{titleCase(b.name)}</span>
                            <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>{b.area}{b.current ? " · you are here" : ""}</span>
                          </span>
                          <a href={b.maps} target="_blank" rel="noreferrer" className="shrink-0 text-[12.5px] font-semibold underline" style={{ color: priceColor }}>Map</a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {(live?.address || live?.hours) && (
                  <section className="px-4 pt-8">
                    <div className="rounded-[20px] p-4" style={{ background: "var(--surface)", border: "1px solid var(--line)", boxShadow: cardShadow }}>
                      <h3 className="text-[19px]" style={head}>Find us</h3>
                      {live?.address && <p className="mt-2 flex gap-2 text-[13.5px]"><MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: accentText }} aria-hidden />{live.address}</p>}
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
                                const isToday = today != null && (i + 1) % 7 === today;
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
                  </section>
                )}

                {!!live?.reviews?.length && (
                  <section className="pt-8">
                    <div className="mb-3 flex items-baseline justify-between px-4">
                      <h3 className="text-[19px]" style={head}>What guests say</h3>
                      <span className="text-[12px]" style={{ color: "var(--muted)" }}>Reviews from Google Maps</span>
                    </div>
                    <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {live.reviews.map((r, i) => (
                        <figure key={i} className="w-[280px] shrink-0 snap-start rounded-[18px] p-4" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
                          <div className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                            {Array.from({ length: 5 }).map((_, k) => <Star key={k} aria-hidden className="h-3.5 w-3.5" style={{ color: "#F5B400", fill: k < r.rating ? "#F5B400" : "transparent" }} />)}
                          </div>
                          <blockquote className="mt-2 line-clamp-5 text-[13.5px] leading-relaxed">{r.text}</blockquote>
                          <figcaption className="mt-3 truncate text-[12px]" style={{ color: "var(--muted)" }}>
                            {r.authorUri ? <a href={r.authorUri} target="_blank" rel="noreferrer" className="font-semibold" style={{ color: "var(--ink)" }}>{r.author}</a> : <span className="font-semibold">{r.author}</span>}
                            {r.when && ` · ${r.when}`} · Google
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  </section>
                )}

                {/* owner card on phones (desktop shows the side panel) */}
                <section className="px-4 pt-10 lg:hidden">
                  <OwnerBlock title={ownerTitle} points={L.owner_points} pricing={doc.pricing} claimHref={claimHref} external={!!ndtWhatsapp} compact />
                </section>

                <footer className="mt-8 px-4 pb-6 text-center text-[12px] leading-relaxed" style={{ color: "var(--muted)" }}>
                  Menu: {doc.menu.is_sample ? "sample" : "from their website"}.{live?.rating != null || live?.hours ? " Rating and hours: Google Maps." : ""}
                  {beauty ? " Service pictures" : " Dish pictures"}: illustrations{useStock ? " / sample photos" : ""}.
                  <br />Concept by <span style={{ fontFamily: "var(--f-ndt-head)", fontWeight: 800 }}>Netdevtech</span> · netdevtech.io
                </footer>
              </main>
            </div>

            {/* items flying into the cart */}
            {flights.map((f) => (
              <m.div
                key={f.id}
                className="pointer-events-none absolute left-0 top-0 z-40 flex h-11 w-11 items-center justify-center rounded-full shadow-lg"
                style={{ background: "var(--surface)" }}
                initial={{ x: f.x, y: f.y, scale: 1, opacity: 1 }}
                animate={{ x: [f.x, (f.x + f.tx) / 2, f.tx], y: [f.y, Math.min(f.y, f.ty) - 60, f.ty], scale: [1, 1.1, 0.45], opacity: [1, 1, 0.9] }}
                transition={{ duration: 0.65, ease: "easeInOut" }}
                onAnimationComplete={() => { setFlights((all) => all.filter((x) => x.id !== f.id)); setBump((b) => b + 1); }}
              >
                <DishIcon name={f.icon} className="h-8 w-8" />
              </m.div>
            ))}

            {/* floating cart button */}
            <AnimatePresence>
              {count > 0 && !cartOpen && (
                <m.button
                  key="cartbar"
                  initial={{ y: 96 }}
                  animate={{ y: 0 }}
                  exit={{ y: 96 }}
                  transition={spring}
                  onClick={() => setCartOpen(true)}
                  className="absolute inset-x-3 bottom-3 z-30 flex items-center justify-between rounded-[18px] px-4 py-3.5 text-white"
                  style={{ background: accent, boxShadow: "0 14px 34px -12px rgba(0,0,0,0.55)" }}
                >
                  <span className="flex items-center gap-2.5 text-[14px] font-bold">
                    <m.span key={bump} initial={{ scale: reduce ? 1 : 1.45 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }} className="flex h-7 min-w-7 items-center justify-center rounded-full bg-white px-1.5 text-[12.5px]" style={{ color: accent }}>
                      {count}
                    </m.span>
                    {L.view_cart}
                  </span>
                  <span className="flex items-center gap-1.5 text-[14px] font-bold">
                    {total != null && fmtMoney(total, currency)}
                    <ShoppingBag className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                </m.button>
              )}
            </AnimatePresence>

            {/* item sheet */}
            <Sheet open={!!sheet} onClose={() => setSheet(null)} spring={spring} label={sheet?.item.name || "Item"}>
              {sheet && (
                <ItemSheetBody
                  key={sheet.key}
                  item={sheet.item}
                  category={sheet.category}
                  icon={iconOf(sheet.item, sheet.category)}
                  head={head}
                  accent={accent}
                  priceColor={priceColor}
                  currency={currency}
                  initial={cart[sheet.key] || 1}
                  addLabel={L.add_to_cart}
                  onAdd={(q, el) => {
                    addFrom(sheet.key, q, iconOf(sheet.item, sheet.category), el);
                    setSheet(null);
                  }}
                />
              )}
            </Sheet>

            {/* cart sheet */}
            <Sheet open={cartOpen} onClose={() => setCartOpen(false)} spring={spring} label={L.cart_title}>
              <div className="px-5 pb-6">
                <h2 className="text-[22px]" style={head}>{L.cart_title}</h2>
                <p className="mt-0.5 text-[12.5px]" style={{ color: "var(--muted)" }}>{modeLabel}{mode === "dinein" ? " · table 12 (from the QR code)" : ""}</p>
                <ul className="mt-3 space-y-2.5">
                  {lines.map((l) => (
                    <li key={l.key} className="flex items-center gap-3 rounded-[14px] p-2" style={{ background: "var(--surface2)" }}>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]" style={{ background: "var(--tile)" }}>
                        <DishIcon name={iconOf(l.item!, l.category)} className="h-8 w-8" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-semibold">{l.item!.name}</span>
                        <span className="text-[12.5px]" style={{ color: "var(--muted)" }}>{l.unit != null ? fmtMoney(l.unit * l.qty, currency) : ""}</span>
                      </span>
                      <AddControl compact qty={l.qty} accent={accent} ink={accentText} onChange={(q) => setQty(l.key, q)} label={l.item!.name} addWord={L.add} />
                    </li>
                  ))}
                </ul>
                {total != null && (
                  <div className="mt-3 flex justify-between border-t pt-3 text-[15px] font-bold" style={{ borderColor: "var(--line)" }}>
                    <span>Total</span><span>{fmtMoney(total, currency)}</span>
                  </div>
                )}
                <pre className="mt-4 max-h-28 overflow-auto whitespace-pre-wrap rounded-[12px] p-3 text-[12px] leading-relaxed" style={{ background: "var(--surface2)", color: "var(--muted)", fontFamily: "inherit" }}>{orderText}</pre>
                <a
                  href={wa(ndtWhatsapp, orderText)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => { setCartOpen(false); setToast(L.toast); }}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-[16px] py-3.5 text-[15px] font-bold text-white"
                  style={{ background: "#128C4A" }}
                >
                  <WhatsAppGlyph /> {L.cta}
                </a>
                <p className="mt-2 text-center text-[12px]" style={{ color: "var(--muted)" }}>
                  Demo: opens a WhatsApp preview{ndtWhatsapp ? " to Netdevtech" : ""}.{doc.business.whatsapp ? ` In the live version orders go to ${name}'s WhatsApp ${fmtPhone(doc.business.whatsapp)}.` : ""}
                </p>
              </div>
            </Sheet>

            <AnimatePresence>
              {toast && (
                <m.div role="status" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
                  className="absolute inset-x-4 top-4 z-50 flex items-center gap-2 rounded-[16px] px-4 py-3 text-[13px] font-medium text-white shadow-xl" style={{ background: NDT.ink }}>
                  <Check className="h-4 w-4 shrink-0" style={{ color: NDT.live }} aria-hidden /> {toast}
                </m.div>
              )}
            </AnimatePresence>
          </div>

          <aside className="hidden max-w-[400px] text-white lg:block">
            <OwnerBlock title={ownerTitle} points={L.owner_points} pricing={doc.pricing} claimHref={claimHref} external={!!ndtWhatsapp} />
          </aside>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

/** Above-the-fold entrances, the hero gradient and the floating icons run on CSS, so the page
 *  is visible and animated before any JavaScript arrives. All of it stops for reduced motion. */
const CSS = `
.ndt-hero{background:radial-gradient(40% 40% at 30% 35%,color-mix(in srgb,var(--a) 60%,#fff) 0%,transparent 70%),radial-gradient(45% 45% at 72% 62%,color-mix(in srgb,var(--a) 55%,#000) 0%,transparent 70%),var(--a);animation:ndtGrad 16s ease-in-out infinite;will-change:transform}
@keyframes ndtGrad{0%,100%{transform:translate(0,0) rotate(0deg)}50%{transform:translate(6%,-4%) rotate(8deg)}}
.ndt-tilt{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .25s ease-out}
.ndt-float{animation:ndtFloat 7s ease-in-out infinite}
.ndt-float-0{width:104px;height:104px;right:22px;top:58px}
.ndt-float-1{width:72px;height:72px;right:132px;top:112px;animation-delay:-2s;animation-duration:8s}
.ndt-float-2{width:62px;height:62px;right:40px;top:178px;animation-delay:-4s;animation-duration:6.5s}
.ndt-float-3{width:54px;height:54px;left:20px;top:64px;animation-delay:-1s;animation-duration:9s;opacity:.85}
@keyframes ndtFloat{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-12px) rotate(3deg)}}
.ndt-word{animation:ndtRise .6s cubic-bezier(.22,1,.36,1) both}
@keyframes ndtRise{from{transform:translateY(16px)}to{transform:none}}
.ndt-in{animation:ndtRise .55s cubic-bezier(.22,1,.36,1) both}
.ndt-badge{animation:ndtSlide .5s cubic-bezier(.22,1,.36,1) both}
@keyframes ndtUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes ndtSlide{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}
.ndt-card{opacity:0;transform:translateY(16px);transition:opacity .45s cubic-bezier(.22,1,.36,1),transform .45s cubic-bezier(.22,1,.36,1),box-shadow .25s}
.ndt-card.ndt-shown{opacity:1;transform:none}
@media (hover:hover){.ndt-card.ndt-shown:hover{transform:translateY(-4px) rotate(-.6deg)}.ndt-card-r.ndt-shown:hover{transform:translateY(-4px) rotate(.6deg)}}
.ndt-card.ndt-shown:active{transform:scale(.97);transition-delay:0s!important}
.ndt-pop{animation:ndtPop .22s ease-out both}
@keyframes ndtPop{from{opacity:.4;transform:scale(.92)}to{opacity:1;transform:none}}
.ndt-bump{display:inline-block;animation:ndtBump .3s cubic-bezier(.34,1.56,.64,1) both}
@keyframes ndtBump{from{transform:scale(1.35)}to{transform:none}}
.ndt-ping{animation:ndtPing 1.6s cubic-bezier(0,0,.2,1) infinite;opacity:.6}
@keyframes ndtPing{75%,100%{transform:scale(2.4);opacity:0}}
.ndt-bob{animation:ndtBob 5s ease-in-out infinite}
@keyframes ndtBob{0%,100%{transform:translate(-50%,-50%)}50%{transform:translate(-50%,-56%)}}
.ndt-scan{animation:ndtScan 2.2s ease-in-out infinite}
@keyframes ndtScan{0%,100%{top:8%}50%{top:86%}}
@media (prefers-reduced-motion:reduce){.ndt-hero,.ndt-float,.ndt-word,.ndt-in,.ndt-badge,.ndt-ping,.ndt-bob,.ndt-scan,.ndt-pop,.ndt-bump{animation:none!important}.ndt-tilt{transform:none!important}.ndt-card{opacity:1;transform:none;transition:none}}
`;

function WhatsAppGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.2-1.6-1.2-3s.8-2.2 1-2.5c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.7-.1 1.2Z" /></svg>
  );
}

/** An image that swaps to `fallback` if it can't load - never a broken box. */
function SafeImage({ src, alt, sizes, fallback }: { src: string; alt: string; sizes: string; fallback?: React.ReactNode }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <>{fallback ?? null}</>;
  return <Image src={src} alt={alt} fill unoptimized sizes={sizes} style={{ objectFit: "cover" }} onError={() => setOk(false)} />;
}

/** Their logo in a tile (dark tile for white logos); disappears if the image fails. */
function Logo({ src, alt, light }: { src: string; alt: string; light?: boolean }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return (
    <div className={`ndt-in relative mb-3 h-14 w-14 overflow-hidden rounded-[16px] shadow-lg ring-2 ring-white/70 ${light ? "bg-[#151515]" : "bg-white"}`}>
      <Image src={src} alt={alt} fill unoptimized sizes="56px" style={{ objectFit: "contain", padding: 6 }} onError={() => setOk(false)} />
    </div>
  );
}

/** Dine-in: an animated table QR card (a decorative code, not a real one). */
function QrCard({ seed, accent, label, name }: { seed: string; accent: string; label: string; name: string }) {
  const cells = useMemo(() => {
    let h = 2166136261;
    for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const out: boolean[] = [];
    for (let i = 0; i < 121; i++) { h = Math.imul(h ^ (h >>> 13), 1274126177); out.push(((h >>> 7) & 3) === 0 || ((h >>> 9) & 1) === 1); }
    return out;
  }, [seed]);
  const finder = (r: number, c: number) => (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
  return (
    <div className="mt-3 flex items-center gap-4 rounded-[18px] p-4" style={{ background: "var(--surface)", border: "1px solid var(--line)" }}>
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[12px] bg-white p-2">
        <svg viewBox="0 0 11 11" className="h-full w-full" aria-hidden shapeRendering="crispEdges">
          {cells.map((on, i) => {
            const r = Math.floor(i / 11), c = i % 11;
            const f = finder(r, c);
            const fill = f ? ((r % 8 === 1 || r === 9) && (c % 8 === 1 || c === 9) ? "#fff" : "#111") : on ? "#111" : "#fff";
            return <rect key={i} x={c} y={r} width="1" height="1" fill={fill} />;
          })}
        </svg>
        <span className="ndt-scan absolute inset-x-1 h-[3px] rounded-full" style={{ background: accent, boxShadow: `0 0 12px 2px ${accent}` }} />
      </div>
      <div className="min-w-0">
        <p className="text-[12px] font-bold uppercase tracking-wider" style={{ color: label }}>Table 12</p>
        <p className="mt-0.5 text-[15px] font-bold leading-snug" style={{ fontFamily: "var(--f-ndt-head)" }}>Scan to order at {name}</p>
        <p className="mt-1 text-[12px]" style={{ color: "var(--muted)" }}>Orders go straight to the kitchen - no waiting for the waiter.</p>
      </div>
    </div>
  );
}

/** "+ Add" that turns into a "- 1 +" stepper (plain CSS, no layout measuring); reports the
 *  tapped element for the fly-to-cart. */
function AddControl({ qty, accent, ink, onChange, label, addWord = "Add", compact }: { qty: number; accent: string; ink?: string; onChange: (q: number, el: Element | null) => void; label: string; addWord?: string; compact?: boolean }) {
  const h = compact ? "h-8" : "h-9";
  if (qty === 0) {
    return (
      <button onClick={(e) => onChange(1, e.currentTarget)} className={`ndt-pop flex ${h} shrink-0 items-center gap-1 rounded-full ${compact ? "px-2.5 text-[12.5px]" : "px-3.5 text-[13px]"} font-bold transition-transform active:scale-95`} style={{ color: ink || accent, border: `1.5px solid ${ink || accent}` }} aria-label={`Add ${label}`}>
        <Plus className="h-4 w-4" aria-hidden /> {addWord}
      </button>
    );
  }
  return (
    <div className={`ndt-pop flex ${h} shrink-0 items-center rounded-full text-white`} style={{ background: accent }}>
      <button onClick={(e) => onChange(qty - 1, e.currentTarget)} className={`flex ${h} ${compact ? "w-7" : "w-9"} items-center justify-center`} aria-label={`Remove one ${label}`}><Minus className="h-4 w-4" aria-hidden /></button>
      <span key={qty} className="ndt-bump min-w-4 text-center text-[13.5px] font-bold" aria-live="polite">{qty}</span>
      <button onClick={(e) => onChange(qty + 1, e.currentTarget)} className={`flex ${h} ${compact ? "w-7" : "w-9"} items-center justify-center`} aria-label={`Add one more ${label}`}><Plus className="h-4 w-4" aria-hidden /></button>
    </div>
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
          <m.div className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <m.div
            className="absolute inset-x-0 bottom-0 max-h-[88%] overflow-y-auto rounded-t-[24px] shadow-2xl"
            style={{ background: "var(--surface)", color: "var(--ink)" }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={spring}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 600) onClose(); }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-center pb-1 pt-2.5" style={{ background: "var(--surface)" }}>
              <span className="h-1.5 w-10 rounded-full" style={{ background: "var(--line)" }} />
              <button onClick={onClose} className="absolute right-3 top-2 rounded-full p-1.5" aria-label="Close"><X className="h-5 w-5" aria-hidden /></button>
            </div>
            {children}
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function ItemSheetBody({ item, category, icon, head, accent, priceColor, currency, initial, onAdd, addLabel = "Add to order" }: { item: MenuItem; category: string; icon: string; head: React.CSSProperties; accent: string; priceColor: string; currency: string; initial: number; onAdd: (q: number, el: Element | null) => void; addLabel?: string }) {
  const [q, setQ] = useState(initial);
  const iconRef = useRef<HTMLDivElement>(null);
  const unit = priceNum(item.price);
  return (
    <div className="px-5 pb-6 pt-1">
      <div ref={iconRef} className="relative mx-auto mb-4 flex h-40 items-center justify-center rounded-[20px]" style={{ background: "var(--tile)" }}>
        <DishIcon name={icon} className="ndt-bob absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <p className="text-[12px] font-bold uppercase tracking-wider" style={{ color: "var(--muted)" }}>{category}</p>
      <h2 className="mt-1 text-[24px] leading-tight" style={head}>{item.name}</h2>
      {item.description && <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "var(--muted)" }}>{item.description}</p>}
      <p className="mt-3 text-[17px] font-bold" style={{ color: item.price ? priceColor : "var(--muted)" }}>{item.price || ""}</p>
      <div className="mt-6 flex items-center gap-3">
        <div className="flex items-center rounded-full" style={{ background: "var(--surface2)" }}>
          <button onClick={() => setQ(Math.max(1, q - 1))} className="flex h-11 w-11 items-center justify-center" aria-label="Fewer"><Minus className="h-4 w-4" aria-hidden /></button>
          <span className="min-w-6 text-center text-[15px] font-bold" aria-live="polite">{q}</span>
          <button onClick={() => setQ(q + 1)} className="flex h-11 w-11 items-center justify-center" aria-label="More"><Plus className="h-4 w-4" aria-hidden /></button>
        </div>
        <button onClick={() => onAdd(q, iconRef.current)} className="flex h-11 flex-1 items-center justify-between rounded-full px-5 text-[14px] font-bold text-white" style={{ background: accent }}>
          <span>{addLabel}</span>
          {unit != null && <span>{fmtMoney(unit * q, currency)}</span>}
        </button>
      </div>
    </div>
  );
}

/** "This could be X's own ordering site" - side panel on desktop, a card at the end on phones. */
function OwnerBlock({ title, points, pricing, claimHref, external, compact }: { title: string; points: [string, string][]; pricing: RestaurantDoc["pricing"]; claimHref: string; external: boolean; compact?: boolean }) {
  return (
    <div className={compact ? "rounded-[20px] p-5 text-white" : ""} style={compact ? { background: NDT.gradient } : undefined}>
      <p className="text-[12px] font-bold uppercase tracking-[0.18em]" style={{ color: NDT.violet }}>For the owner</p>
      <h2 className={`mt-2 ${compact ? "text-[22px]" : "text-[32px]"} leading-[1.1]`} style={{ fontFamily: "var(--f-ndt-head)", fontWeight: 800, letterSpacing: "-0.03em" }}>{title}</h2>
      <ul className={`${compact ? "mt-4 space-y-2.5" : "mt-5 space-y-3"}`}>
        {points.map(([h, b], i) => (
          <m.li
            key={h}
            className="flex gap-3"
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: EASE, delay: 0.15 + i * 0.09 }}
          >
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full" style={{ background: "rgba(124,77,255,0.28)" }}>
              <Check className="h-3.5 w-3.5" style={{ color: NDT.live }} aria-hidden />
            </span>
            <span>
              <span className="block text-[14.5px] font-bold">{h}</span>
              <span className="block text-[13px] text-white/70">{b}</span>
            </span>
          </m.li>
        ))}
      </ul>
      {pricing?.claim_price != null && <p className="mt-5 text-[14px] text-white/80">{pricing.currency} {pricing.claim_price.toLocaleString()} for the first year</p>}
      <a
        href={claimHref}
        target={external ? "_blank" : undefined}
        rel="noreferrer"
        className={`${compact ? "mt-5 flex w-full" : "mt-6 inline-flex"} items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-bold text-white transition hover:brightness-110`}
        style={{ background: NDT.primary, boxShadow: "0 12px 30px -8px rgba(79,20,238,0.6)" }}
      >
        {external && <WhatsAppGlyph />} Claim this site
      </a>
      {!compact && <p className="mt-4 text-[12.5px] text-white/50">Concept by <span style={{ fontFamily: "var(--f-ndt-head)", fontWeight: 800 }}>Netdevtech</span> · netdevtech.io</p>}
    </div>
  );
}
