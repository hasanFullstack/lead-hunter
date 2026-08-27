import { Clock, DollarSign, FileText, MapPin, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";
import type { DemoBusiness, DemoCopy } from "@/lib/types";
import { AnimatedItem } from "@/components/AnimatedSection";

interface TrustItem {
  icon: LucideIcon;
  label: string;
}

export function TrustStrip({
  business,
  copy,
}: {
  business: DemoBusiness;
  copy: DemoCopy;
}) {
  const mentionsLicensed = /licen[cs]ed|insured/i.test(
    `${copy.about_body} ${copy.why_us.map((w) => w.body).join(" ")}`
  );

  const defaultItems: TrustItem[] = [
    { icon: ShieldCheck, label: `Local to ${business.suburb}` },
    { icon: DollarSign, label: "Free quotes" },
    mentionsLicensed
      ? { icon: ShieldCheck, label: "Licensed & insured" }
      : { icon: Sparkles, label: "Tidy workmanship" },
    { icon: Clock, label: "Fast response" },
  ];
  const icons = [MapPin, Sparkles, FileText, Clock] as const;
  const items = copy.trust_points !== undefined
    ? copy.trust_points.slice(0, 4).map((label, i) => ({ icon: icons[i], label }))
    : defaultItems;

  return (
    <div className="border-b border-neutral-100 bg-neutral-50">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-8 sm:grid-cols-4 sm:gap-6 sm:py-10">
        {items.map((item, i) => (
          <AnimatedItem
            key={item.label}
            delay={i * 0.05}
            className="flex items-center gap-2.5"
          >
            <item.icon
              className="h-5 w-5 shrink-0"
              style={{ color: "var(--brand)" }}
            />
            <span className="text-sm font-medium text-neutral-700">
              {item.label}
            </span>
          </AnimatedItem>
        ))}
      </div>
    </div>
  );
}
