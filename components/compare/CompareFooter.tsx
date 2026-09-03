import { Code2 } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { DemoAgency } from "@/lib/types";

/**
 * A scaled-down version of netdevtech.io's own footer style (logo +
 * tagline, purple brand) - this page is Netdevtech's own lead-gen tool, so
 * its footer should look like the real site, not repeat the client-facing
 * "preview built by" footer the demo template uses on /[slug].
 *
 * Deliberately pure black (not the CTA section's #0b0b14) plus a top
 * border, so the two dark sections read as distinct rather than melting
 * into one undifferentiated block.
 */
export function CompareFooter({ agency }: { agency: DemoAgency }) {
  return (
    <footer className="border-t border-white/10 bg-black py-12">
      <div className="mx-auto max-w-[1100px] px-4">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:justify-between sm:text-left">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              style={{ background: `linear-gradient(135deg, ${BRAND.primary}, ${BRAND.primaryLight})` }}
            >
              <Code2 className="h-4 w-4 text-white" strokeWidth={2.5} />
            </span>
            <span className="text-base font-bold tracking-tight text-white">{agency.name}</span>
          </div>
          <p className="max-w-xs text-sm text-neutral-500">
            We design, build, and automate digital products that help ambitious teams move faster.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center gap-3 border-t border-white/10 pt-6 text-xs text-neutral-600 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {agency.name}. All rights reserved.</p>
          <a
            href={`mailto:${agency.email}`}
            className="text-neutral-500 underline decoration-neutral-700 underline-offset-4 hover:text-white"
          >
            {agency.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
