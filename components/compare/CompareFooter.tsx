import { Code2 } from "lucide-react";
import { BRAND } from "@/lib/brand";
import type { DemoAgency } from "@/lib/types";

/**
 * A scaled-down version of netdevtech.io's own footer style (dark, logo +
 * tagline, purple brand) - this page is Netdevtech's own lead-gen tool, so
 * its footer should look like the real site, not repeat the client-facing
 * "preview built by" footer the demo template uses on /[slug].
 */
export function CompareFooter({ agency }: { agency: DemoAgency }) {
  return (
    <footer className="bg-[#0b0b14] py-14">
      <div className="mx-auto flex max-w-[1100px] flex-col items-center gap-4 px-4 text-center">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: `linear-gradient(135deg, ${BRAND.primary}, ${BRAND.primaryLight})` }}
          >
            <Code2 className="h-4 w-4 text-white" strokeWidth={2.5} />
          </span>
          <span className="text-base font-bold tracking-tight text-white">{agency.name}</span>
        </div>
        <p className="max-w-sm text-sm text-neutral-400">
          We design, build, and automate digital products that help ambitious teams move faster.
        </p>
        <a
          href={`mailto:${agency.email}`}
          className="text-sm text-neutral-400 underline decoration-neutral-700 underline-offset-4 hover:text-white"
        >
          {agency.email}
        </a>
        <p className="mt-6 text-xs text-neutral-600">
          © {new Date().getFullYear()} {agency.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
