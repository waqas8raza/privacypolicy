"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Mail,
  Printer,
  ShieldCheck,
} from "lucide-react";
import {
  SiteConfig,
  formatReadableDate,
  isCustomPolicyMode,
} from "@/lib/config";
import {
  generatePolicySections,
  parseCustomPolicyBlocks,
  policyToMarkdown,
} from "@/lib/policy-generator";

interface PrivacyPolicyViewProps {
  config: SiteConfig;
  logoOverride?: string;
  showActions?: boolean;
  basePath?: string;
}

export function PrivacyPolicyView({
  config,
  logoOverride,
  showActions = true,
  basePath = "",
}: PrivacyPolicyViewProps) {
  const [copiedMd, setCopiedMd] = useState(false);
  const customMode = isCustomPolicyMode(config);
  const customBlocks = customMode
    ? parseCustomPolicyBlocks(config.privacy.rawPolicyContent || "")
    : [];
  const sections = customMode ? [] : generatePolicySections(config);

  const logoSrc = logoOverride || config.brand.logoPath || "/logo.svg";
  const accent = config.brand.accentColor || "#2563eb";

  async function handleCopyMarkdown() {
    try {
      await navigator.clipboard.writeText(policyToMarkdown(config));
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 2000);
    } catch {
      // Clipboard may be blocked in non-HTTPS contexts
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <img
              src={logoSrc}
              alt={`${config.brand.appName} logo`}
              className="h-14 w-14 rounded-2xl border border-slate-200 bg-white object-contain p-1 shadow-xs shrink-0"
            />
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 mb-2">
                <ShieldCheck className="h-3.5 w-3.5" style={{ color: accent }} />
                <span>Official Privacy Policy</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Privacy Policy for {config.brand.appName}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Published by{" "}
                <span className="font-medium text-slate-800">
                  {config.brand.companyName}
                </span>
                {config.privacy.appType ? ` · ${config.privacy.appType}` : ""}
              </p>
            </div>
          </div>

          {showActions && (
            <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyMarkdown}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {copiedMd ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied Text</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Policy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-white shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / PDF</span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
          {config.brand.effectiveDate && (
            <div className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>
                Effective:{" "}
                <strong className="text-slate-700">
                  {formatReadableDate(config.brand.effectiveDate)}
                </strong>
              </span>
            </div>
          )}
          {config.brand.lastUpdated && (
            <div className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>
                Last Updated:{" "}
                <strong className="text-slate-700">
                  {formatReadableDate(config.brand.lastUpdated)}
                </strong>
              </span>
            </div>
          )}
          {!customMode && config.privacy.jurisdiction && (
            <div className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              <span>
                Jurisdiction:{" "}
                <strong className="text-slate-700">
                  {config.privacy.jurisdiction}
                </strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Single-Section Exact User Policy Mode */}
      {customMode ? (
        <article className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          {customBlocks.length > 0 ? (
            <div className="space-y-4 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
              {customBlocks.map((block, idx) => {
                if (block.type === "heading") {
                  return (
                    <h2
                      key={idx}
                      className="pt-3 text-lg font-semibold text-slate-900 sm:text-xl first:pt-0"
                    >
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === "list") {
                  return (
                    <ul key={idx} className="space-y-2">
                      {block.items.map((item, itemIdx) => (
                        <li key={itemIdx} className="flex items-start gap-2.5">
                          <span
                            className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: accent }}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  );
                }
                return (
                  <p key={idx} className="whitespace-pre-line">
                    {block.text}
                  </p>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No privacy policy content has been added yet.
            </p>
          )}

          <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500">
            <span>
              Questions about this Privacy Policy? Contact{" "}
              <strong className="text-slate-700">
                {config.brand.companyName}
              </strong>
              .
            </span>
            <Link
              href={`${basePath}/contact`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Contact Us</span>
            </Link>
          </div>
        </article>
      ) : (
        /* Guided Multi-Section Mode */
        <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="no-print hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Contents
              </p>
              <nav className="space-y-1">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    {sec.title}
                  </a>
                ))}
              </nav>
              <div className="mt-4 border-t border-slate-100 pt-4">
                <Link
                  href={`${basePath}/contact`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Questions? Contact Us</span>
                </Link>
              </div>
            </div>
          </aside>

          <article className="space-y-6">
            {sections.map((sec) => (
              <section
                key={sec.id}
                id={sec.id}
                className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7"
              >
                <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
                  {sec.title}
                </h2>

                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2 text-sm text-slate-600 sm:text-[15px]">
                    {sec.bullets.map((bullet, idx) => {
                      const colonIdx = bullet.indexOf(":");
                      const hasPrefix = colonIdx > 0 && colonIdx < 42;
                      return (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span
                            className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: accent }}
                          />
                          <span>
                            {hasPrefix ? (
                              <>
                                <strong className="font-medium text-slate-800">
                                  {bullet.slice(0, colonIdx + 1)}
                                </strong>
                                {bullet.slice(colonIdx + 1)}
                              </>
                            ) : (
                              bullet
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {sec.links && sec.links.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 pt-2">
                    {sec.links.map((link, idx) => (
                      <a
                        key={idx}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </a>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </article>
        </div>
      )}
    </div>
  );
}
