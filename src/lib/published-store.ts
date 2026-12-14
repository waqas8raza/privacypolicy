import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { get, put } from "@vercel/blob";
import { SiteConfig } from "./config";

const LOCAL_DIR = path.join(process.cwd(), ".data", "published");

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "image/gif": "gif",
  "image/x-icon": "ico",
};

export function sanitizeSlug(input: string, fallbackAppName: string): string {
  const baseSource = input.trim() || fallbackAppName.trim() || "app";
  const cleaned = baseSource
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

  if (input.trim() && cleaned.length >= 3) {
    return cleaned;
  }

  const suffix = crypto.randomBytes(3).toString("hex");
  return `${cleaned || "site"}-${suffix}`;
}

function parseLogoDataUrl(
  dataUrl: string
): { buffer: Buffer; mime: string; ext: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) return null;
  const mime = match[1].toLowerCase();
  const ext = ALLOWED_IMAGE_MIME[mime];
  if (!ext) return null;
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
    throw new Error("Logo file must be under 2 MB.");
  }
  return { buffer, mime, ext };
}

function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function savePublishedSite(params: {
  config: SiteConfig;
  requestedSlug?: string;
  logoDataUrl?: string;
}): Promise<{ slug: string; config: SiteConfig; storage: "blob" | "local" }> {
  const slug = sanitizeSlug(
    params.requestedSlug ?? "",
    params.config.brand.appName
  );
  const nextConfig: SiteConfig = structuredClone(params.config);
  nextConfig.brand.showCustomizerLink = false;

  if (isBlobConfigured()) {
    if (params.logoDataUrl) {
      const parsed = parseLogoDataUrl(params.logoDataUrl);
      if (parsed) {
        const logoBlob = await put(
          `logos/${slug}-${Date.now()}.${parsed.ext}`,
          parsed.buffer,
          {
            access: "public",
            addRandomSuffix: false,
            contentType: parsed.mime,
          }
        );
        nextConfig.brand.logoPath = logoBlob.url;
      }
    }

    await put(`sites/${slug}.json`, JSON.stringify(nextConfig, null, 2), {
      access: "public",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });

    return { slug, config: nextConfig, storage: "blob" };
  }

  // Local filesystem fallback (dev mode without BLOB_READ_WRITE_TOKEN)
  if (params.logoDataUrl) {
    const parsed = parseLogoDataUrl(params.logoDataUrl);
    if (parsed) {
      nextConfig.brand.logoPath = params.logoDataUrl;
    }
  }

  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(
    path.join(LOCAL_DIR, `${slug}.json`),
    JSON.stringify(nextConfig, null, 2),
    "utf-8"
  );
  return { slug, config: nextConfig, storage: "local" };
}

export async function getPublishedSite(slug: string): Promise<SiteConfig | null> {
  const safeSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (!safeSlug || safeSlug !== slug) return null;

  if (isBlobConfigured()) {
    try {
      const result = await get(`sites/${safeSlug}.json`, {
        access: "public",
        useCache: false,
      });
      if (!result || result.statusCode !== 200 || !result.stream) {
        return null;
      }
      const data = (await new Response(result.stream).json()) as SiteConfig;
      return data;
    } catch {
      return null;
    }
  }

  try {
    const raw = await fs.readFile(
      path.join(LOCAL_DIR, `${safeSlug}.json`),
      "utf-8"
    );
    return JSON.parse(raw) as SiteConfig;
  } catch {
    return null;
  }
}
