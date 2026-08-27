import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDemo } from "@/lib/demo";
import { getTemplateComponent } from "@/components/templates/registry";

export const revalidate = 60;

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
    title: demo.copy.meta_title,
    description: demo.copy.meta_description,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function DemoPage({ params }: PageProps) {
  const demo = await getDemo(params.slug);

  if (!demo) {
    notFound();
  }

  const Template = getTemplateComponent(demo.template);

  return <Template demo={demo} />;
}
