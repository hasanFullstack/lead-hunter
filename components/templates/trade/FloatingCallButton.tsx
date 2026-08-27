"use client";

import { Phone } from "lucide-react";
import type { DemoBusiness } from "@/lib/types";
import { telHref } from "./utils";

export function FloatingCallButton({ business }: { business: DemoBusiness }) {
  return (
    <a
      href={telHref(business.phone)}
      aria-label={`Call ${business.name}`}
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-soft transition hover:brightness-110 sm:hidden"
      style={{ backgroundColor: "var(--accent)" }}
    >
      <Phone className="h-6 w-6" />
    </a>
  );
}
