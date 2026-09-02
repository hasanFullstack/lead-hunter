import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDemo } from "@/lib/demo";
import { getTemplateComponent } from "@/components/templates/registry";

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

  const Template = getTemplateComponent(demo.template);
  // ?bare=1 strips the "Preview built for…" bar — used by /compare/[slug] so
  // its screenshot of this page doesn't capture our own chrome.
  const bare = searchParams?.bare === "1";

  return <Template demo={demo} bare={bare} />;
}
