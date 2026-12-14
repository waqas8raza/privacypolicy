"use client";

import { useEffect, useState, ChangeEvent } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Globe,
  Mail,
  Plus,
  RefreshCw,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { SiteConfig, ThirdPartyService, isCustomPolicyMode } from "@/lib/config";
import type { PublishedSiteSummary } from "@/lib/published-store";
import { PrivacyPolicyView } from "./PrivacyPolicyView";
import { ContactUsView } from "./ContactUsView";

interface CustomizerStudioProps {
  initialConfig: SiteConfig;
}

const SERVICE_PRESETS: ThirdPartyService[] = [
  {
    name: "Firebase Analytics",
    purpose: "Aggregated app usage analytics and feature performance metrics",
    privacyUrl: "https://firebase.google.com/support/privacy",
  },
  {
    name: "Firebase Crashlytics",
    purpose: "Anonymous crash diagnostics and stability reporting",
    privacyUrl: "https://firebase.google.com/support/privacy",
  },
  {
    name: "Google AdMob",
    purpose: "Advertising delivery and measurement within the application",
    privacyUrl: "https://support.google.com/admob/answer/6128543",
  },
  {
    name: "Stripe",
    purpose: "Secure payment processing and subscription billing",
    privacyUrl: "https://stripe.com/privacy",
  },
  {
    name: "Supabase",
    purpose: "Authentication, database storage, and backend infrastructure",
    privacyUrl: "https://supabase.com/privacy",
  },
];

const DATA_TOGGLES: Array<{
  key: keyof Omit<SiteConfig["privacy"]["dataCollected"], "customItems">;
  label: string;
}> = [
  { key: "personalInfo", label: "Personal & Account Info" },
  { key: "deviceInfo", label: "Device Info" },
  { key: "usageAnalytics", label: "Usage Analytics" },
  { key: "locationData", label: "Location Data" },
  { key: "cameraOrPhotos", label: "Camera / Photos / Files" },
  { key: "crashLogs", label: "Crash Logs" },
  { key: "cookies", label: "Cookies / Local Storage" },
];

export function CustomizerStudio({ initialConfig }: CustomizerStudioProps) {
  const [config, setConfig] = useState<SiteConfig>(() => {
    const cloned = structuredClone(initialConfig);
    if (!cloned.privacy.mode) {
      cloned.privacy.mode = "custom";
    }
    return cloned;
  });
  const [logoPreview, setLogoPreview] = useState<string | undefined>(undefined);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [editorTab, setEditorTab] = useState<"brand" | "contact" | "privacy">(
    "brand"
  );
  const [previewTab, setPreviewTab] = useState<"privacy" | "contact" | "json">(
    "privacy"
  );
  const [copiedJson, setCopiedJson] = useState(false);
  const [customSlug, setCustomSlug] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [copiedLinkKey, setCopiedLinkKey] = useState<string | null>(null);
  const [publishedLinks, setPublishedLinks] = useState<{
    slug: string;
    overview: string;
    privacyPolicy: string;
    contact: string;
  } | null>(null);

  const [deployedSites, setDeployedSites] = useState<PublishedSiteSummary[]>([]);
  const [loadingSites, setLoadingSites] = useState(true);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

  const customPolicyMode = isCustomPolicyMode(config);
  const jsonOutput = JSON.stringify(config, null, 2);

  async function refreshDeployedSites() {
    setLoadingSites(true);
    try {
      const res = await fetch("/api/publish", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { sites?: PublishedSiteSummary[] };
      setDeployedSites(data.sites ?? []);
    } catch {
      // Ignore transient fetch errors
    } finally {
      setLoadingSites(false);
    }
  }

  useEffect(() => {
    setOrigin(window.location.origin);
    void refreshDeployedSites();
  }, []);

  function handleLogoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoPreview(reader.result);
        setConfig((prev) => ({
          ...prev,
          brand: {
            ...prev.brand,
            logoPath: `/${file.name}`,
          },
        }));
      }
    };
    reader.readAsDataURL(file);
  }

  function downloadConfigJson() {
    const blob = new Blob([jsonOutput + "\n"], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site.config.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyConfigJson() {
    try {
      await navigator.clipboard.writeText(jsonOutput);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  function resetAll() {
    const cloned = structuredClone(initialConfig);
    if (!cloned.privacy.mode) cloned.privacy.mode = "custom";
    setConfig(cloned);
    setLogoPreview(undefined);
    setUploadedFileName("");
    setCustomSlug("");
    setPublishError("");
    setPublishedLinks(null);
  }

  async function handlePublish() {
    setPublishing(true);
    setPublishError("");
    try {
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config,
          slug: customSlug.trim() || undefined,
          logoDataUrl: logoPreview,
        }),
      });
      const data = (await res.json()) as {
        slug?: string;
        urls?: { overview: string; privacyPolicy: string; contact: string };
        error?: string;
      };
      if (!res.ok || !data.urls || !data.slug) {
        throw new Error(data.error || "Publishing failed.");
      }
      const baseOrigin =
        typeof window !== "undefined" ? window.location.origin : origin;
      setPublishedLinks({
        slug: data.slug,
        overview: `${baseOrigin}${data.urls.overview}`,
        privacyPolicy: `${baseOrigin}${data.urls.privacyPolicy}`,
        contact: `${baseOrigin}${data.urls.contact}`,
      });
      await refreshDeployedSites();
    } catch (err) {
      setPublishError(
        err instanceof Error ? err.message : "Could not publish pages."
      );
    } finally {
      setPublishing(false);
    }
  }

  async function handleDeleteSite(slug: string) {
    setDeletingSlug(slug);
    setPublishError("");
    try {
      const res = await fetch(
        `/api/publish?slug=${encodeURIComponent(slug)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Failed to delete deployed pages.");
      }
      setDeployedSites((prev) => prev.filter((item) => item.slug !== slug));
      if (publishedLinks?.slug === slug) {
        setPublishedLinks(null);
      }
      setConfirmDeleteSlug(null);
    } catch (err) {
      setPublishError(
        err instanceof Error ? err.message : "Could not delete deployed pages."
      );
    } finally {
      setDeletingSlug(null);
    }
  }

  async function copyLiveUrl(key: string, url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLinkKey(key);
      setTimeout(() => setCopiedLinkKey(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  }

  function addService(preset?: ThirdPartyService) {
    setConfig((prev) => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        thirdPartyServices: [
          ...prev.privacy.thirdPartyServices,
          preset ?? { name: "", purpose: "", privacyUrl: "" },
        ],
      },
    }));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8 space-y-6">
      {/* Top Action Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Create &amp; Publish Privacy Policy + Contact Us
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Add your logo, company &amp; contact details, and your complete policy text—then publish live Vercel URLs in one click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={customSlug}
              onChange={(e) => setCustomSlug(e.target.value)}
              placeholder="Optional URL slug (e.g. my-app)"
              className="w-52 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              <Rocket className="h-3.5 w-3.5" />
              <span>{publishing ? "Publishing..." : "Publish Live Pages"}</span>
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={copyConfigJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {copiedJson ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied JSON</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy JSON</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={downloadConfigJson}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download JSON</span>
            </button>
          </div>
        </div>

        {publishError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            {publishError}
          </div>
        )}

        {publishedLinks && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-emerald-900">
                Live pages published at <code className="font-mono">/p/{publishedLinks.slug}</code>!
              </p>
              <button
                type="button"
                onClick={() => handleDeleteSite(publishedLinks.slug)}
                disabled={deletingSlug === publishedLinks.slug}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>
                  {deletingSlug === publishedLinks.slug
                    ? "Deleting..."
                    : "Delete This Deployment"}
                </span>
              </button>
            </div>
            <div className="grid gap-2.5 md:grid-cols-3">
              {(
                [
                  {
                    key: "privacy",
                    label: "Privacy Policy URL",
                    url: publishedLinks.privacyPolicy,
                  },
                  {
                    key: "contact",
                    label: "Contact Us URL",
                    url: publishedLinks.contact,
                  },
                  {
                    key: "overview",
                    label: "Overview Portal URL",
                    url: publishedLinks.overview,
                  },
                ] as const
              ).map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500">
                      {item.label}
                    </p>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-xs font-semibold text-blue-700 hover:underline"
                    >
                      {item.url}
                    </a>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyLiveUrl(item.key, item.url)}
                      className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      title="Copy URL"
                    >
                      {copiedLinkKey === item.key ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                      title="Open live page"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Editor + Live Preview */}
      <div className="grid gap-6 xl:grid-cols-[460px_1fr]">
        {/* Left Editor Panel */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden self-start">
          <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 p-1">
            {(
              [
                { id: "brand", label: "Logo & Company" },
                { id: "contact", label: "Contact Details" },
                { id: "privacy", label: "Policy Data" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setEditorTab(tab.id)}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  editorTab === tab.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="max-h-[75vh] overflow-y-auto p-5 space-y-4">
            {editorTab === "brand" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Upload Logo (PNG, SVG, JPG, WebP)
                  </label>
                  <label className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3 hover:bg-slate-100/70 cursor-pointer">
                    <img
                      src={logoPreview || config.brand.logoPath || "/logo.svg"}
                      alt="Logo preview"
                      className="h-11 w-11 rounded-xl border border-slate-200 bg-white object-contain p-1 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-800 flex items-center gap-1.5">
                        <Upload className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          {uploadedFileName
                            ? uploadedFileName
                            : "Choose logo image file"}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Uploaded automatically when you publish live pages.
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <FieldInput
                    label="App / Product Name *"
                    value={config.brand.appName}
                    onChange={(v) =>
                      setConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, appName: v },
                      }))
                    }
                  />
                  <FieldInput
                    label="Company / Developer *"
                    value={config.brand.companyName}
                    onChange={(v) =>
                      setConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, companyName: v },
                      }))
                    }
                  />
                </div>

                <FieldInput
                  label="Tagline"
                  value={config.brand.tagline}
                  onChange={(v) =>
                    setConfig((p) => ({
                      ...p,
                      brand: { ...p.brand, tagline: v },
                    }))
                  }
                />

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Short Description
                  </label>
                  <textarea
                    rows={3}
                    value={config.brand.description}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, description: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Accent Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={config.brand.accentColor || "#2563eb"}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            brand: { ...p.brand, accentColor: e.target.value },
                          }))
                        }
                        className="h-9 w-11 rounded border border-slate-200 bg-white p-0.5 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={config.brand.accentColor}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            brand: { ...p.brand, accentColor: e.target.value },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-mono text-slate-800"
                      />
                    </div>
                  </div>
                  <FieldInput
                    label="Website URL"
                    value={config.brand.websiteUrl}
                    onChange={(v) =>
                      setConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, websiteUrl: v },
                      }))
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <FieldInput
                    label="Effective Date"
                    type="date"
                    value={config.brand.effectiveDate}
                    onChange={(v) =>
                      setConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, effectiveDate: v },
                      }))
                    }
                  />
                  <FieldInput
                    label="Last Updated"
                    type="date"
                    value={config.brand.lastUpdated}
                    onChange={(v) =>
                      setConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, lastUpdated: v },
                      }))
                    }
                  />
                </div>
              </>
            )}

            {editorTab === "contact" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <FieldInput
                    label="Support Email *"
                    value={config.contact.email}
                    onChange={(v) =>
                      setConfig((p) => ({
                        ...p,
                        contact: { ...p.contact, email: v },
                      }))
                    }
                  />
                  <FieldInput
                    label="Privacy Email"
                    value={config.contact.privacyEmail || ""}
                    onChange={(v) =>
                      setConfig((p) => ({
                        ...p,
                        contact: { ...p.contact, privacyEmail: v },
                      }))
                    }
                  />
                </div>

                <FieldInput
                  label="Phone Number"
                  value={config.contact.phone || ""}
                  onChange={(v) =>
                    setConfig((p) => ({
                      ...p,
                      contact: { ...p.contact, phone: v },
                    }))
                  }
                />

                <FieldInput
                  label="Office Address"
                  value={config.contact.address || ""}
                  onChange={(v) =>
                    setConfig((p) => ({
                      ...p,
                      contact: { ...p.contact, address: v },
                    }))
                  }
                />

                <div className="grid grid-cols-2 gap-3">
                  <FieldInput
                    label="Business Hours"
                    value={config.contact.businessHours || ""}
                    onChange={(v) =>
                      setConfig((p) => ({
                        ...p,
                        contact: { ...p.contact, businessHours: v },
                      }))
                    }
                  />
                  <FieldInput
                    label="Response Time"
                    value={config.contact.responseTime || ""}
                    onChange={(v) =>
                      setConfig((p) => ({
                        ...p,
                        contact: { ...p.contact, responseTime: v },
                      }))
                    }
                  />
                </div>

                <FieldInput
                  label="Form Endpoint (Optional Formspree / Web3Forms URL)"
                  value={config.contact.formEndpoint || ""}
                  placeholder="Leave blank to open user email app"
                  onChange={(v) =>
                    setConfig((p) => ({
                      ...p,
                      contact: { ...p.contact, formEndpoint: v },
                    }))
                  }
                />

                <div className="border-t border-slate-100 pt-3 space-y-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Social Links (optional)
                  </p>
                  {(
                    ["website", "twitter", "github", "linkedin", "instagram"] as const
                  ).map((net) => (
                    <FieldInput
                      key={net}
                      label={net.charAt(0).toUpperCase() + net.slice(1)}
                      value={config.contact.socialLinks?.[net] || ""}
                      placeholder={`https://${net}.com/...`}
                      onChange={(v) =>
                        setConfig((p) => ({
                          ...p,
                          contact: {
                            ...p.contact,
                            socialLinks: {
                              ...p.contact.socialLinks,
                              [net]: v,
                            },
                          },
                        }))
                      }
                    />
                  ))}
                </div>
              </>
            )}

            {editorTab === "privacy" && (
              <>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-1 grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((p) => ({
                        ...p,
                        privacy: { ...p.privacy, mode: "custom" },
                      }))
                    }
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      customPolicyMode
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Single Policy Text
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((p) => ({
                        ...p,
                        privacy: { ...p.privacy, mode: "guided" },
                      }))
                    }
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      !customPolicyMode
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Guided Builder
                  </button>
                </div>

                {customPolicyMode ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-700">
                        Complete Privacy Policy Content
                      </label>
                      {config.privacy.rawPolicyContent && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfig((p) => ({
                              ...p,
                              privacy: { ...p.privacy, rawPolicyContent: "" },
                            }))
                          }
                          className="text-[11px] font-medium text-slate-500 hover:text-rose-600 cursor-pointer"
                        >
                          Clear text
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Paste or write your exact policy data here. It will appear as-is on your Privacy Policy page (optional: use{" "}
                      <code>## Heading</code> and <code>- bullet</code>).
                    </p>
                    <textarea
                      rows={18}
                      value={config.privacy.rawPolicyContent ?? ""}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          privacy: {
                            ...p.privacy,
                            mode: "custom",
                            rawPolicyContent: e.target.value,
                          },
                        }))
                      }
                      placeholder="Paste your complete privacy policy text here..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                    />
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <FieldInput
                        label="App Type"
                        value={config.privacy.appType}
                        onChange={(v) =>
                          setConfig((p) => ({
                            ...p,
                            privacy: { ...p.privacy, appType: v },
                          }))
                        }
                      />
                      <FieldInput
                        label="Jurisdiction"
                        value={config.privacy.jurisdiction}
                        onChange={(v) =>
                          setConfig((p) => ({
                            ...p,
                            privacy: { ...p.privacy, jurisdiction: v },
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Intro Content (one paragraph per line)
                      </label>
                      <textarea
                        rows={4}
                        value={config.privacy.introContent.join("\n")}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            privacy: {
                              ...p.privacy,
                              introContent: e.target.value.split("\n"),
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-700 mb-2">
                        Data Categories Collected
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {DATA_TOGGLES.map((item) => (
                          <label
                            key={item.key}
                            className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-2 text-xs text-slate-700"
                          >
                            <input
                              type="checkbox"
                              checked={config.privacy.dataCollected[item.key]}
                              onChange={(e) =>
                                setConfig((p) => ({
                                  ...p,
                                  privacy: {
                                    ...p.privacy,
                                    dataCollected: {
                                      ...p.privacy.dataCollected,
                                      [item.key]: e.target.checked,
                                    },
                                  },
                                }))
                              }
                            />
                            <span>{item.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Purposes of Use (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={config.privacy.purposes.join("\n")}
                        onChange={(e) =>
                          setConfig((p) => ({
                            ...p,
                            privacy: {
                              ...p.privacy,
                              purposes: e.target.value.split("\n"),
                            },
                          }))
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                      />
                    </div>

                    <div className="border-t border-slate-100 pt-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-700">
                          Third-Party Services
                        </p>
                        <button
                          type="button"
                          onClick={() => addService()}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {SERVICE_PRESETS.map((preset) => (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() => addService(preset)}
                            className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
                          >
                            + {preset.name}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2">
                        {config.privacy.thirdPartyServices.map((svc, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 space-y-1.5"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Service Name"
                                value={svc.name}
                                onChange={(e) =>
                                  setConfig((p) => {
                                    const next = [
                                      ...p.privacy.thirdPartyServices,
                                    ];
                                    next[idx] = {
                                      ...next[idx],
                                      name: e.target.value,
                                    };
                                    return {
                                      ...p,
                                      privacy: {
                                        ...p.privacy,
                                        thirdPartyServices: next,
                                      },
                                    };
                                  })
                                }
                                className="flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setConfig((p) => ({
                                    ...p,
                                    privacy: {
                                      ...p.privacy,
                                      thirdPartyServices:
                                        p.privacy.thirdPartyServices.filter(
                                          (_, i) => i !== idx
                                        ),
                                    },
                                  }))
                                }
                                className="text-slate-400 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <input
                              type="text"
                              placeholder="Purpose"
                              value={svc.purpose}
                              onChange={(e) =>
                                setConfig((p) => {
                                  const next = [...p.privacy.thirdPartyServices];
                                  next[idx] = {
                                    ...next[idx],
                                    purpose: e.target.value,
                                  };
                                  return {
                                    ...p,
                                    privacy: {
                                      ...p.privacy,
                                      thirdPartyServices: next,
                                    },
                                  };
                                })
                              }
                              className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                            />
                            <input
                              type="text"
                              placeholder="Privacy Policy URL"
                              value={svc.privacyUrl}
                              onChange={(e) =>
                                setConfig((p) => {
                                  const next = [...p.privacy.thirdPartyServices];
                                  next[idx] = {
                                    ...next[idx],
                                    privacyUrl: e.target.value,
                                  };
                                  return {
                                    ...p,
                                    privacy: {
                                      ...p.privacy,
                                      thirdPartyServices: next,
                                    },
                                  };
                                })
                              }
                              className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Live Preview Panel */}
        <div className="rounded-2xl border border-slate-200 bg-slate-100/80 overflow-hidden shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Live Preview
            </span>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setPreviewTab("privacy")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  previewTab === "privacy"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Privacy Policy</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("contact")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  previewTab === "contact"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Contact Us</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("json")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  previewTab === "json"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                <span>site.config.json</span>
              </button>
            </div>
          </div>

          <div className="max-h-[75vh] overflow-y-auto">
            {previewTab === "privacy" && (
              <PrivacyPolicyView
                config={config}
                logoOverride={logoPreview}
                showActions={false}
              />
            )}
            {previewTab === "contact" && (
              <ContactUsView config={config} logoOverride={logoPreview} />
            )}
            {previewTab === "json" && (
              <pre className="p-5 text-xs font-mono text-slate-800 bg-slate-50 overflow-x-auto">
                {jsonOutput}
              </pre>
            )}
          </div>
        </div>
      </div>

      {/* Deployed Pages Manager (List & Delete) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Globe className="h-4 w-4 text-blue-600" />
              <span>Deployed Policy &amp; Contact Pages</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Open live links or delete deployed pages you no longer need.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refreshDeployedSites()}
            disabled={loadingSites}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingSites ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>

        {loadingSites && deployedSites.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">
            Loading deployed pages...
          </p>
        ) : deployedSites.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">
            No custom pages published yet. Fill in your details above and click{" "}
            <strong>Publish Live Pages</strong>.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {deployedSites.map((site) => {
              const policyPath = `/p/${site.slug}/privacy-policy`;
              const contactPath = `/p/${site.slug}/contact`;
              const policyUrl = origin ? `${origin}${policyPath}` : policyPath;
              const contactUrl = origin
                ? `${origin}${contactPath}`
                : contactPath;
              const isConfirming = confirmDeleteSlug === site.slug;
              const isDeleting = deletingSlug === site.slug;

              return (
                <div
                  key={site.slug}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={site.logoPath || "/logo.svg"}
                      alt={`${site.appName} logo`}
                      className="h-10 w-10 rounded-xl border border-slate-200 bg-white object-contain p-1 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {site.appName}
                        </p>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-600">
                          /p/{site.slug}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {site.companyName}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={policyPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <span>Privacy Policy</span>
                      <ExternalLink className="h-3 w-3 text-slate-400" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        void copyLiveUrl(`list-p-${site.slug}`, policyUrl)
                      }
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 cursor-pointer"
                      title="Copy Privacy Policy URL"
                    >
                      {copiedLinkKey === `list-p-${site.slug}` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <a
                      href={contactPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <span>Contact Us</span>
                      <ExternalLink className="h-3 w-3 text-slate-400" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        void copyLiveUrl(`list-c-${site.slug}`, contactUrl)
                      }
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 cursor-pointer"
                      title="Copy Contact Us URL"
                    >
                      {copiedLinkKey === `list-c-${site.slug}` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {isConfirming ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleDeleteSite(site.slug)}
                          disabled={isDeleting}
                          className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                        >
                          {isDeleting ? "Deleting..." : "Confirm Delete"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSlug(null)}
                          className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteSlug(site.slug)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
      />
    </div>
  );
}
