import { Globe, Mail, Zap } from "lucide-react";
import { AnimatedItem, AnimatedSection } from "@/components/AnimatedSection";

export function Reassurance({ currentWebsite }: { currentWebsite: string }) {
  const points = [
    { icon: Globe, text: `You keep your domain — ${currentWebsite} stays yours` },
    { icon: Mail, text: "Your email keeps working" },
    { icon: Zap, text: "No downtime — we switch it over in one go" },
  ];

  return (
    <AnimatedSection className="border-y border-neutral-100 bg-neutral-50">
      <div className="mx-auto grid max-w-3xl grid-cols-1 gap-4 px-4 py-10 sm:grid-cols-3 sm:gap-6">
        {points.map((p, i) => (
          <AnimatedItem
            key={p.text}
            delay={i * 0.05}
            className="flex items-start gap-2.5 sm:flex-col sm:items-center sm:text-center"
          >
            <p.icon
              className="h-5 w-5 shrink-0"
              style={{ color: "var(--brand)" }}
            />
            <span className="text-sm font-medium text-neutral-700">{p.text}</span>
          </AnimatedItem>
        ))}
      </div>
    </AnimatedSection>
  );
}
