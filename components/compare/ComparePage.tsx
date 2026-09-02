import type { DemoDocument } from "@/lib/types";
import { PreviewBar } from "@/components/templates/trade/PreviewBar";
import { AnimatedItem, AnimatedSection } from "@/components/AnimatedSection";
import { parseReasons } from "@/lib/reasons";
import { PhoneMockup } from "./PhoneMockup";
import { WhatWeFound } from "./WhatWeFound";
import { Reassurance } from "./Reassurance";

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
  const { business, audit, agency, theme, slug } = demo;
  const currentWebsite = business.current_website ?? "";
  const previewUrl = `${siteBaseUrl.replace(/\/$/, "")}/${slug}`;
  const claimUrl = `${agency.url.replace(/\/$/, "")}/claim?demo=${encodeURIComponent(slug)}`;
  const calUrl = process.env.NEXT_PUBLIC_CAL_URL;
  const issueCount = parseReasons(audit.reasons).length;

  return (
    <div
      style={
        {
          "--brand": theme?.primary || "#0e5a8a",
          "--accent": theme?.accent || "#f4a300",
        } as React.CSSProperties
      }
      className="bg-white"
    >
      <PreviewBar businessName={business.name} agency={agency} slug={slug} />

      {/* Hero */}
      <header className="relative overflow-hidden bg-neutral-950 py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -left-24 -top-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
            style={{ backgroundColor: "var(--brand)" }}
          />
          <div
            className="absolute -bottom-24 right-0 h-80 w-80 rounded-full opacity-10 blur-3xl"
            style={{ backgroundColor: "var(--accent)" }}
          />
        </div>

        <div className="relative mx-auto max-w-[1100px] px-4 text-center">
          <p
            className="mb-3 text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: "var(--accent)" }}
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
                style={{ backgroundColor: "var(--accent)" }}
              />
              {issueCount} issue{issueCount === 1 ? "" : "s"} found on your current site
            </p>
          )}
        </div>
      </header>

      {/* Phones */}
      <AnimatedSection className="mx-auto max-w-[1100px] px-4 py-16 sm:py-24">
        <div className="flex flex-col items-center gap-10 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-center min-[900px]:gap-6">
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
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-neutral-400 shadow-sm">
              vs
            </span>
          </div>

          <AnimatedItem delay={0.1} className="flex flex-col items-center gap-4">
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
              className="text-sm font-semibold underline decoration-2 underline-offset-4"
              style={{ color: "var(--brand)" }}
            >
              Open the live preview →
            </a>
          </AnimatedItem>
        </div>
      </AnimatedSection>

      <WhatWeFound reasons={audit.reasons} score={audit.score} />

      {currentWebsite && <Reassurance currentWebsite={currentWebsite} />}

      {/* CTA */}
      <section className="bg-neutral-950 py-16 sm:py-24">
        <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-3 px-4 text-center">
          <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold tracking-tight text-white">
            $2,490 — everything for the first year
          </h2>
          <p className="text-neutral-400">then $79/month from year two</p>
          <a
            href={claimUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 w-full max-w-sm rounded-full px-8 py-4 text-base font-semibold text-neutral-950 shadow-lg transition hover:brightness-105 sm:w-auto"
            style={{ backgroundColor: "var(--accent)" }}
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
      </section>
    </div>
  );
}
