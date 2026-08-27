"use client";

import { Mail } from "lucide-react";
import type { DemoAgency } from "@/lib/types";

export function PreviewBar({
  businessName,
  agency,
  slug,
}: {
  businessName: string;
  agency: DemoAgency;
  slug: string;
}) {
  const claimUrl = `${agency.url.replace(/\/$/, "")}/claim?demo=${encodeURIComponent(
    slug
  )}`;

  return (
    <div className="sticky top-0 z-50 w-full bg-neutral-950 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:text-sm">
        <p className="text-center text-neutral-300 sm:text-left">
          Preview built for{" "}
          <span className="font-semibold text-white">{businessName}</span> by{" "}
          <span className="font-semibold text-white">{agency.name}</span>
          <span className="hidden sm:inline">
            {" "}
            · This is a demo — nothing here is live yet
          </span>
        </p>
        <div className="flex shrink-0 items-center justify-center gap-3">
          <a
            href={`mailto:${agency.email}`}
            className="hidden items-center gap-1.5 text-neutral-300 transition hover:text-white sm:inline-flex"
          >
            <Mail className="h-3.5 w-3.5" />
            Email {agency.name}
          </a>
          <a
            href={claimUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 font-semibold text-neutral-950 transition hover:bg-neutral-200"
          >
            Claim this site →
          </a>
        </div>
      </div>
    </div>
  );
}
