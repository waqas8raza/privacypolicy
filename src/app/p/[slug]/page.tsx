import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedSite } from "@/lib/published-store";
import { HomeOverviewView } from "@/components/HomeOverviewView";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) return { title: "Not Found" };
  return {
    title: `${site.brand.appName} — Privacy & Support`,
    description: site.brand.description,
    icons: { icon: site.brand.logoPath || "/logo.svg" },
  };
}

export default async function PublishedHomePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) notFound();
  return <HomeOverviewView config={site} basePath={`/p/${slug}`} />;
}
