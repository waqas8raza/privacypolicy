import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedSite } from "@/lib/published-store";
import { PrivacyPolicyView } from "@/components/PrivacyPolicyView";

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
    title: `Privacy Policy | ${site.brand.appName}`,
    description: `Official Privacy Policy for ${site.brand.appName} by ${site.brand.companyName}.`,
    icons: { icon: site.brand.logoPath || "/logo.svg" },
  };
}

export default async function PublishedPrivacyPolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) notFound();
  return <PrivacyPolicyView config={site} basePath={`/p/${slug}`} />;
}
