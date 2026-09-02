import type { DemoDocument } from "@/lib/types";
import { PreviewBar } from "./PreviewBar";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { TrustStrip } from "./TrustStrip";
import { Services } from "./Services";
import { About } from "./About";
import { Reviews } from "./Reviews";
import { ServiceAreas } from "./ServiceAreas";
import { Faq } from "./Faq";
import { Contact } from "./Contact";
import { Footer } from "./Footer";
import { FloatingCallButton } from "./FloatingCallButton";

export function TradeTemplate({ demo, bare }: { demo: DemoDocument; bare?: boolean }) {
  const { business, copy, theme, agency, slug } = demo;

  return (
    <div
      style={
        {
          "--brand": theme?.primary || "#0e5a8a",
          "--accent": theme?.accent || "#f4a300",
        } as React.CSSProperties
      }
      className="bg-white"
    >
      {!bare && <PreviewBar businessName={business.name} agency={agency} slug={slug} />}
      <Header business={business} bare={bare} />
      <main>
        <Hero business={business} copy={copy} />
        <TrustStrip business={business} copy={copy} />
        <Services copy={copy} />
        <About copy={copy} />
        <Reviews business={business} copy={copy} />
        <ServiceAreas copy={copy} />
        <Faq copy={copy} />
        <Contact business={business} />
      </main>
      <Footer business={business} agency={agency} />
      <FloatingCallButton business={business} />
    </div>
  );
}
