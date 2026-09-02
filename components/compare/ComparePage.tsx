import type { DemoDocument } from "@/lib/types";
import { PreviewBar } from "@/components/templates/trade/PreviewBar";
import { PhoneMockup } from "./PhoneMockup";
import { WhatWeFound } from "./WhatWeFound";
import { Reassurance } from "./Reassurance";

const THUM_BASE = "https://image.thum.io/get/width/600/crop/1200";

export function ComparePage({
  demo,
  siteBaseUrl,
}: {
  demo: DemoDocument;
  siteBaseUrl: string;
}) {
  const { business, audit, agency, slug } = demo;
  const currentWebsite = business.current_website ?? "";
  const previewUrl = `${siteBaseUrl.replace(/\/$/, "")}/${slug}`;
  const claimUrl = `${agency.url.replace(/\/$/, "")}/claim?demo=${encodeURIComponent(slug)}`;
  const calUrl = process.env.NEXT_PUBLIC_CAL_URL;

  return (
    <div className="bg-white">
      <PreviewBar businessName={business.name} agency={agency} slug={slug} />

      <header className="mx-auto max-w-3xl px-4 pt-10 text-center sm:pt-14">
        <h1 className="text-xl font-extrabold tracking-tight text-neutral-950 sm:text-2xl">
          {business.name} — your current site vs a rebuild by {agency.name}
        </h1>
      </header>

      <section className="mx-auto flex max-w-3xl flex-col items-center gap-10 px-4 py-10 min-[900px]:flex-row min-[900px]:items-start min-[900px]:justify-center min-[900px]:gap-8">
        <PhoneMockup
          label="Your site today"
          imgSrc={`${THUM_BASE}/${currentWebsite}`}
          linkHref={currentWebsite}
          linkLabel={currentWebsite.replace(/^https?:\/\//, "")}
        />

        <div className="flex flex-col items-center">
          <PhoneMockup
            label="Rebuilt preview"
            imgSrc={`${THUM_BASE}/${previewUrl}`}
            linkHref={previewUrl}
            linkLabel="the live preview"
          />
          <a
            href={`/${slug}`}
            className="mt-4 text-sm font-semibold underline decoration-2 underline-offset-4"
            style={{ color: "var(--brand)" }}
          >
            Open the live preview →
          </a>
        </div>
      </section>

      <WhatWeFound reasons={audit.reasons} score={audit.score} />

      {currentWebsite && <Reassurance currentWebsite={currentWebsite} />}

      <section className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-4 py-14 text-center sm:py-20">
        <a
          href={claimUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full max-w-sm rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:brightness-110 sm:w-auto sm:text-base"
          style={{ backgroundColor: "var(--brand)" }}
        >
          Make this yours — $2,490 for the first year
        </a>
        {calUrl && (
          <a
            href={calUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-neutral-600 underline decoration-2 underline-offset-4 hover:text-neutral-900"
          >
            Book a 15-minute call
          </a>
        )}
      </section>
    </div>
  );
}
