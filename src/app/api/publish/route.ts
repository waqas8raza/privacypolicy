import { NextResponse } from "next/server";
import { SiteConfig } from "@/lib/config";
import { savePublishedSite } from "@/lib/published-store";

interface PublishBody {
  config?: SiteConfig;
  slug?: string;
  logoDataUrl?: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as PublishBody;
    const config = body?.config;

    if (!config?.brand?.appName?.trim()) {
      return NextResponse.json(
        { error: "App Name is required before publishing." },
        { status: 400 }
      );
    }

    if (!config?.contact?.email?.trim()) {
      return NextResponse.json(
        { error: "Support Email is required before publishing." },
        { status: 400 }
      );
    }

    const result = await savePublishedSite({
      config,
      requestedSlug: body.slug,
      logoDataUrl: body.logoDataUrl,
    });

    const base = `/p/${result.slug}`;
    return NextResponse.json({
      slug: result.slug,
      storage: result.storage,
      urls: {
        overview: base,
        privacyPolicy: `${base}/privacy-policy`,
        contact: `${base}/contact`,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to publish pages.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
