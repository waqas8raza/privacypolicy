import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedSite } from "@/lib/published-store";
import { ContactUsView } from "@/components/ContactUsView";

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
    title: `Contact Us | ${site.brand.appName}`,
    description: `Contact ${site.brand.companyName} for ${site.brand.appName} support and privacy inquiries.`,
    icons: { icon: site.brand.logoPath || "/logo.svg" },
  };
}

export default async function PublishedContactPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) notFound();
  return <ContactUsView config={site} />;
}
