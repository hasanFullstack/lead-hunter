import type { DemoDocument } from "@/lib/types";
import { PreviewBar } from "@/components/templates/trade/PreviewBar";
import { AnimatedItem, AnimatedSection } from "@/components/AnimatedSection";
import { parseReasons } from "@/lib/reasons";
import { BRAND } from "@/lib/brand";
import { PhoneMockup } from "./PhoneMockup";
import { WhatWeFound } from "./WhatWeFound";
import { Reassurance } from "./Reassurance";
import { CompareFooter } from "./CompareFooter";

// A mobile viewport (390x844 — an iPhone 13/14's logical size) rendered at
// 2x, cropped to exactly one screen's worth of page so both frames land at
// the same aspect ratio regardless of how long the underlying page is. See
// https://www.thum.io/docs for param syntax. `wait/2` gives our own
// framer-motion hero fade-ins (~0.8s, see Hero.tsx) time to settle before
// the capture, and `noanimate` keeps the response a static PNG.
const THUM_PARAMS = "viewportWidth/390/width/780/crop/844/wait/2/noanimate";

function screenshotUrl(target: string): string {
  return `https://image.thum.io/get/${THUM_PARAMS}/${target}`;
}

export function ComparePage({
  demo,
  siteBaseUrl,
  currentWebsiteReachable,
}: {
  demo: DemoDocument;
  siteBaseUrl: string;
  currentWebsiteReachable: boolean;
}) {
  const { business, audit, agency, slug } = demo;
  const currentWebsite = business.current_website ?? "";
  const previewUrl = `${siteBaseUrl.replace(/\/$/, "")}/${slug}`;
  const claimUrl = `${agency.url.replace(/\/$/, "")}/claim?demo=${encodeURIComponent(slug)}`;
  const calUrl = process.env.NEXT_PUBLIC_CAL_URL;
  const issueCount = parseReasons(audit.reasons).length;

  return (
    <div className="bg-white">
      <PreviewBar businessName={business.name} agency={agency} slug={slug} />

      {/* Hero - fixed Netdevtech brand (not the lead's own theme), a real
          gradient + dot-grid texture instead of two flat blurred circles. */}
      <header className="relative overflow-hidden bg-[#0b0b14] py-20 sm:py-28">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage: "radial-gradient(ellipse 70% 60% at 50% 30%, black 40%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 30%, black 40%, transparent 100%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute left-1/2 top-0 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/3 rounded-full opacity-40 blur-[100px]"
            style={{ backgroundColor: BRAND.primary }}
          />
          <div
            className="absolute -bottom-32 right-0 h-96 w-96 rounded-full opacity-20 blur-[100px]"
            style={{ backgroundColor: BRAND.primaryLight }}
          />
        </div>

        <div className="relative mx-auto max-w-[1100px] px-4 text-center">
          <p
            className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-white/90"
            style={{ borderColor: `${BRAND.primaryLight}55`, backgroundColor: `${BRAND.primary}22` }}
          >
            Free preview
          </p>
          <h1 className="text-[clamp(2rem,6vw,3.75rem)] font-extrabold leading-[1.05] tracking-tight text-white">
            {business.name}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-neutral-300 sm:text-lg">
            Your current site, next to a rebuild by {agency.name} — see the difference for yourself.
          </p>
          {issueCount > 0 && (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: BRAND.primaryLight }}
              />
              {issueCount} issue{issueCount === 1 ? "" : "s"} found on your current site
            </p>
          )}
        </div>
      </header>

      {/* Phones - a soft radial backdrop behind them so they don't sit in
          flat empty space, and matching spacing/weight either side. */}
      <AnimatedSection className="relative overflow-hidden px-4 py-16 sm:py-24">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 60% 55% at 50% 45%, ${BRAND.primaryLight}14, transparent 70%)`,
          }}
        />
        <div className="relative mx-auto flex max-w-[1100px] flex-col items-center gap-10 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-center min-[900px]:gap-6">
          <AnimatedItem>
            <PhoneMockup
              badge="Now"
              tone="muted"
              unreachable={!currentWebsiteReachable}
              imgSrc={screenshotUrl(currentWebsite)}
              linkHref={currentWebsite}
              linkLabel={currentWebsite.replace(/^https?:\/\//, "")}
            />
          </AnimatedItem>

          <div className="relative hidden min-[900px]:block min-[900px]:self-stretch">
            <div className="h-full w-px bg-neutral-200" />
            <span
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide shadow-sm"
              style={{ borderColor: `${BRAND.primary}33`, color: BRAND.primary }}
            >
              vs
            </span>
          </div>

          <AnimatedItem delay={0.1} className="flex flex-col items-center gap-9">
            <PhoneMockup
              badge="Rebuilt"
              tone="accent"
              emphasize
              imgSrc={screenshotUrl(`${previewUrl}?bare=1`)}
              linkHref={previewUrl}
              linkLabel="the live preview"
            />
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition hover:bg-neutral-50"
              style={{ borderColor: `${BRAND.primary}33`, color: BRAND.primary }}
            >
              Open the live preview →
            </a>
          </AnimatedItem>
        </div>
      </AnimatedSection>

      <WhatWeFound reasons={audit.reasons} score={audit.score} />

      {currentWebsite && <Reassurance currentWebsite={currentWebsite} />}

      {/* CTA - no pricing here; that's a conversation for the claim page.
          A glowing bordered card (not just more flat dark background) so it
          reads as its own moment, distinct from the footer right after it. */}
      <section className="relative overflow-hidden bg-[#0b0b14] py-16 sm:py-24">
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[100px]"
          style={{ backgroundColor: BRAND.primary }}
        />
        <div className="relative mx-auto max-w-[700px] px-4">
          <div
            className="flex flex-col items-center gap-3 rounded-3xl border px-6 py-12 text-center sm:px-16"
            style={{
              borderColor: `${BRAND.primaryLight}33`,
              background: `linear-gradient(180deg, ${BRAND.primary}14, transparent)`,
            }}
          >
            <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold tracking-tight text-white">
              Ready to make this yours?
            </h2>
            <p className="text-neutral-400">We can have it live within days - no pricing surprises, we'll talk it through.</p>
            <a
              href={claimUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 w-full max-w-sm rounded-full px-8 py-4 text-base font-semibold text-white shadow-lg transition hover:brightness-110 sm:w-auto"
              style={{ background: `linear-gradient(135deg, ${BRAND.primary}, ${BRAND.primaryLight})` }}
            >
              Claim this site
            </a>
            {calUrl && (
              <a
                href={calUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 text-sm font-medium text-neutral-400 underline decoration-2 underline-offset-4 hover:text-white"
              >
                Book a 15-minute call
              </a>
            )}
          </div>
        </div>
      </section>

      <CompareFooter agency={agency} />
    </div>
  );
}
