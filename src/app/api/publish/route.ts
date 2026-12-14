import { NextResponse } from "next/server";
import { SiteConfig } from "@/lib/config";
import {
  deletePublishedSite,
  listPublishedSites,
  savePublishedSite,
} from "@/lib/published-store";

interface PublishBody {
  config?: SiteConfig;
  slug?: string;
  logoDataUrl?: string;
}

export async function GET() {
  try {
    const sites = await listPublishedSites();
    return NextResponse.json({ sites });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load published pages.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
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

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    let slug = searchParams.get("slug")?.trim() ?? "";

    if (!slug) {
      try {
        const body = (await req.json()) as { slug?: string };
        slug = body?.slug?.trim() ?? "";
      } catch {
        // Ignore empty body
      }
    }

    if (!slug) {
      return NextResponse.json(
        { error: "Missing slug parameter." },
        { status: 400 }
      );
    }

    const deleted = await deletePublishedSite(slug);
    if (!deleted) {
      return NextResponse.json(
        { error: "Published site not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ deleted: true, slug });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete published pages.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
