import type { DemoAgency, DemoBusiness } from "@/lib/types";
import { telHref, currentYear } from "./utils";

export function Footer({
  business,
  agency,
}: {
  business: DemoBusiness;
  agency: DemoAgency;
}) {
  return (
    <footer className="bg-neutral-900 py-10 text-neutral-400">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-white">{business.name}</p>
            <p className="mt-1 text-xs">
              <a href={telHref(business.phone)} className="hover:text-white">
                {business.phone}
              </a>{" "}
              · {business.address}
            </p>
          </div>
          <p className="text-xs">
            © {currentYear()} {business.name}
          </p>
        </div>

        <div className="mt-6 border-t border-white/10 pt-6 text-xs">
          Website preview by{" "}
          <a
            href={agency.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-neutral-300 underline decoration-white/20 underline-offset-2 hover:text-white"
          >
            {agency.name}
          </a>
        </div>
      </div>
    </footer>
  );
}
