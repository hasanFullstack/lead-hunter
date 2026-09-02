import { Globe, Mail, Zap } from "lucide-react";
import { AnimatedItem, AnimatedSection } from "@/components/AnimatedSection";
import { BRAND } from "@/lib/brand";

export function Reassurance({ currentWebsite }: { currentWebsite: string }) {
  const points = [
    { icon: Globe, title: "Your domain", text: `${currentWebsite} stays yours` },
    { icon: Mail, title: "Your email", text: "Keeps working exactly as it does today" },
    { icon: Zap, title: "No downtime", text: "We switch it over in one go" },
  ];

  return (
    <AnimatedSection className="border-y border-neutral-100 bg-neutral-50 py-16 sm:py-20">
      <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-4 px-4 sm:grid-cols-3 sm:gap-6">
        {points.map((p, i) => (
          <AnimatedItem
            key={p.title}
            delay={i * 0.05}
            className="flex flex-col items-center gap-3 rounded-2xl bg-white p-6 text-center shadow-card"
          >
            <span
              className="flex h-11 w-11 items-center justify-center rounded-full"
              style={{ backgroundColor: `${BRAND.primary}14` }}
            >
              <p.icon className="h-5 w-5" style={{ color: BRAND.primary }} />
            </span>
            <div>
              <p className="text-sm font-semibold text-neutral-900">{p.title}</p>
              <p className="mt-1 text-xs text-neutral-500">{p.text}</p>
            </div>
          </AnimatedItem>
        ))}
      </div>
    </AnimatedSection>
  );
}
