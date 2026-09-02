"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

/**
 * A ~320px-wide phone-shaped frame around a thum.io screenshot. Shows a
 * grey skeleton while the image loads and a small fallback card (linking
 * out to the real page) if thum.io fails or rate-limits.
 */
export function PhoneMockup({
  label,
  imgSrc,
  linkHref,
  linkLabel,
}: {
  label: string;
  imgSrc: string;
  linkHref: string;
  linkLabel: string;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  return (
    <div className="flex w-full max-w-[320px] flex-col items-center">
      <p className="mb-3 text-sm font-semibold text-neutral-600">{label}</p>
      <div
        className="relative w-full overflow-hidden rounded-[2rem] border-4 border-neutral-900 bg-neutral-100 shadow-soft"
        style={{ aspectRatio: "9 / 16" }}
      >
        {status === "error" ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
            <ImageOff className="h-6 w-6 shrink-0 text-neutral-400" />
            <p className="text-xs text-neutral-500">
              Couldn&apos;t load a screenshot — see{" "}
              <a
                href={linkHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline"
                style={{ color: "var(--brand)" }}
              >
                {linkLabel}
              </a>
            </p>
          </div>
        ) : (
          <>
            {status === "loading" && (
              <div className="absolute inset-0 animate-pulse-slow bg-neutral-200" />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element -- thum.io is a
                remote screenshot service, not something next/image can optimise */}
            <img
              src={imgSrc}
              alt={`Screenshot of ${label.toLowerCase()}`}
              loading="lazy"
              className={`h-full w-full object-cover object-top transition-opacity duration-300 ${
                status === "loaded" ? "opacity-100" : "opacity-0"
              }`}
              onLoad={() => setStatus("loaded")}
              onError={() => setStatus("error")}
            />
          </>
        )}
      </div>
    </div>
  );
}
