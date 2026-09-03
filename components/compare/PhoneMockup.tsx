import { ImageOff } from "lucide-react";
import { BRAND } from "@/lib/brand";

/**
 * A realistic phone-device frame (bezel, notch, drop shadow) around a
 * self-hosted screenshot (baked in by screenshot_demos.py as a data: URI -
 * see lib/types.ts DemoScreenshots). Both callers request the same 390:844
 * aspect ratio so the two frames always render at the same height.
 *
 * No loading state needed - the image is already embedded in the page's
 * own HTML, not fetched over the network at view time. `imgSrc` is only
 * null when the target genuinely couldn't be captured (e.g. the business's
 * current site is dead), in which case we show a fallback card instead of
 * an empty frame.
 */
export function PhoneMockup({
  badge,
  tone = "muted",
  imgSrc,
  linkHref,
  linkLabel,
  emphasize = false,
}: {
  badge: string;
  tone?: "muted" | "accent";
  imgSrc: string | null | undefined;
  linkHref: string;
  linkLabel: string;
  emphasize?: boolean;
}) {
  return (
    <div
      // Fixed (not percentage) width: both phones sit in an auto-sized flex
      // item on desktop, and a `w-full` child there resolves against its
      // sibling's content size instead of a real box — giving "Now" and
      // "Rebuilt" different widths (and, via aspect-ratio, different
      // heights). A definite length sidesteps that entirely.
      className={`flex w-[230px] max-w-full flex-col items-center sm:w-[270px] ${
        emphasize ? "sm:scale-[1.06]" : ""
      }`}
    >
      <span
        className={`mb-4 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
          tone === "accent" ? "text-white" : "bg-neutral-200 text-neutral-500"
        }`}
        style={tone === "accent" ? { backgroundColor: BRAND.primary } : undefined}
      >
        {badge}
      </span>

      <div
        className={`relative w-full overflow-hidden rounded-[2.75rem] border-[6px] bg-neutral-900 ${
          tone === "accent"
            ? "border-neutral-900 shadow-[0_35px_70px_-20px_rgba(79,20,238,0.45)]"
            : "border-neutral-900 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.4)]"
        }`}
        style={{ aspectRatio: "390 / 844" }}
      >
        {/* notch */}
        <div className="pointer-events-none absolute left-1/2 top-0 z-10 h-5 w-24 -translate-x-1/2 rounded-b-2xl bg-neutral-900" />

        <div className="absolute inset-0 overflow-hidden rounded-[2.25rem] bg-neutral-100">
          {imgSrc ? (
            // eslint-disable-next-line @next/next/no-img-element -- a data: URI baked in
            // at generation time, not something next/image's remote loader applies to
            <img
              src={imgSrc}
              alt={`Screenshot of the "${badge}" version`}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
              <ImageOff className="h-6 w-6 shrink-0 text-neutral-400" />
              <p className="text-xs text-neutral-500">
                Couldn&apos;t capture a screenshot — see{" "}
                <a
                  href={linkHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium underline"
                  style={{ color: BRAND.primary }}
                >
                  {linkLabel}
                </a>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
