import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getDemo } from "@/lib/demo";
import { getSiteBaseUrl, isUrlReachable } from "@/lib/site";
import { ComparePage } from "@/components/compare/ComparePage";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const demo = await getDemo(params.slug);

  if (!demo) {
    return { title: "Not found" };
  }

  return {
    title: `${demo.business.name} — before & after`,
    description: `A side-by-side comparison of ${demo.business.name}'s current website and a rebuild by ${demo.agency.name}.`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function ComparePageRoute({ params }: PageProps) {
  const demo = await getDemo(params.slug);

  if (!demo) {
    notFound();
  }

  // Nothing to compare against - fall back to the plain demo page.
  if (!demo.business.current_website) {
    redirect(`/${params.slug}`);
  }

  const siteBaseUrl = getSiteBaseUrl();
  const currentWebsiteReachable = await isUrlReachable(demo.business.current_website);

  return (
    <ComparePage
      demo={demo}
      siteBaseUrl={siteBaseUrl}
      currentWebsiteReachable={currentWebsiteReachable}
    />
  );
}
