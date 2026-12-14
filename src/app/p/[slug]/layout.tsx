import { notFound } from "next/navigation";
import { getPublishedSite } from "@/lib/published-store";
import { SiteShell } from "@/components/SiteShell";

export const dynamic = "force-dynamic";

export default async function PublishedSiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const siteConfig = await getPublishedSite(slug);
  if (!siteConfig) {
    notFound();
  }

  return (
    <SiteShell config={siteConfig} basePath={`/p/${slug}`}>
      {children}
    </SiteShell>
  );
}
