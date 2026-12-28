import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDemo } from "@/lib/demo";
import { getTemplateComponent } from "@/components/templates/registry";
import { RestaurantTemplate } from "@/components/templates/restaurant/RestaurantTemplate";
import type { RestaurantDoc } from "@/lib/types";
import { getSiteBaseUrl } from "@/lib/site";

export const revalidate = 60;

interface PageProps {
  params: { slug: string };
  searchParams: { bare?: string };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const demo = await getDemo(params.slug);

  if (!demo) {
    return { title: "Not found" };
  }

  if ((demo as unknown as { template?: string }).template === "restaurant") {
    const r = demo as unknown as RestaurantDoc;
    // link previews (WhatsApp, email, Instagram): og:image comes from ./opengraph-image.tsx
    const ogTitle = `${r.business.name} – your own ordering site`;
    const ogDescription = "0% commission orders straight to your WhatsApp. Concept by Netdevtech.";
    return {
      metadataBase: new URL(getSiteBaseUrl()),
      title: `${r.business.name} · Order online`,
      description: [r.business.cuisine, r.business.area].filter(Boolean).join(" in ") + ". A concept ordering site by Netdevtech.",
      robots: { index: false, follow: false },
      openGraph: { title: ogTitle, description: ogDescription, type: "website", url: `/${r.slug}`, siteName: "Netdevtech" },
      twitter: { card: "summary_large_image", title: ogTitle, description: ogDescription },
    };
  }

  return {
    title: demo.copy.meta_title,
    description: demo.copy.meta_description,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function DemoPage({ params, searchParams }: PageProps) {
  const demo = await getDemo(params.slug);

  if (!demo) {
    notFound();
  }

  if ((demo as unknown as { template?: string }).template === "restaurant") {
    return <RestaurantTemplate doc={demo as unknown as RestaurantDoc} />;
  }

  const Template = getTemplateComponent(demo.template);
  // ?bare=1 strips the "Preview built for…" bar — used by /compare/[slug] so
  // its screenshot of this page doesn't capture our own chrome.
  const bare = searchParams?.bare === "1";

  return <Template demo={demo} bare={bare} />;
}
