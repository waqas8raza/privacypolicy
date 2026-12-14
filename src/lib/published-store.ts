import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { del, get, list, put } from "@vercel/blob";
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

export interface PublishedSiteSummary {
  slug: string;
  appName: string;
  companyName: string;
  logoPath: string;
  lastUpdated: string;
  uploadedAt: string;
}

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

function normalizeSafeSlug(slug: string): string | null {
  const safeSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (!safeSlug || safeSlug !== slug) return null;
  return safeSlug;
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
  const safeSlug = normalizeSafeSlug(slug);
  if (!safeSlug) return null;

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

export async function listPublishedSites(): Promise<PublishedSiteSummary[]> {
  if (isBlobConfigured()) {
    const { blobs } = await list({ prefix: "sites/", limit: 100 });
    const jsonBlobs = blobs
      .filter((b) => b.pathname.startsWith("sites/") && b.pathname.endsWith(".json"))
      .sort(
        (a, b) =>
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );

    const summaries = await Promise.all(
      jsonBlobs.map(async (blob): Promise<PublishedSiteSummary | null> => {
        const slug = blob.pathname.slice("sites/".length, -".json".length);
        const site = await getPublishedSite(slug);
        if (!site) return null;
        return {
          slug,
          appName: site.brand.appName,
          companyName: site.brand.companyName,
          logoPath: site.brand.logoPath || "/logo.svg",
          lastUpdated: site.brand.lastUpdated || "",
          uploadedAt: new Date(blob.uploadedAt).toISOString(),
        };
      })
    );

    return summaries.filter((item): item is PublishedSiteSummary => item !== null);
  }

  try {
    const entries = await fs.readdir(LOCAL_DIR, { withFileTypes: true });
    const files = entries.filter((e) => e.isFile() && e.name.endsWith(".json"));
    const summaries = await Promise.all(
      files.map(async (file): Promise<PublishedSiteSummary | null> => {
        const slug = file.name.slice(0, -".json".length);
        const fullPath = path.join(LOCAL_DIR, file.name);
        try {
          const [raw, stat] = await Promise.all([
            fs.readFile(fullPath, "utf-8"),
            fs.stat(fullPath),
          ]);
          const site = JSON.parse(raw) as SiteConfig;
          return {
            slug,
            appName: site.brand.appName,
            companyName: site.brand.companyName,
            logoPath: site.brand.logoPath || "/logo.svg",
            lastUpdated: site.brand.lastUpdated || "",
            uploadedAt: stat.mtime.toISOString(),
          };
        } catch {
          return null;
        }
      })
    );

    return summaries
      .filter((item): item is PublishedSiteSummary => item !== null)
      .sort(
        (a, b) =>
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
  } catch {
    return [];
  }
}

export async function deletePublishedSite(slug: string): Promise<boolean> {
  const safeSlug = normalizeSafeSlug(slug);
  if (!safeSlug) return false;

  if (isBlobConfigured()) {
    const existing = await getPublishedSite(safeSlug);
    if (!existing) return false;

    const { blobs: logoBlobs } = await list({
      prefix: `logos/${safeSlug}-`,
      limit: 100,
    });
    const targets = [
      `sites/${safeSlug}.json`,
      ...logoBlobs.map((b) => b.url),
    ];
    await del(targets);
    return true;
  }

  try {
    await fs.unlink(path.join(LOCAL_DIR, `${safeSlug}.json`));
    return true;
  } catch {
    return false;
  }
}
