import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { SiteConfig, formatReadableDate } from "@/lib/config";

interface HomeOverviewViewProps {
  config: SiteConfig;
  basePath?: string;
}

export function HomeOverviewView({
  config,
  basePath = "",
}: HomeOverviewViewProps) {
  const { brand, contact, privacy } = config;
  const accent = brand.accentColor || "#2563eb";
  const logoSrc = brand.logoPath || "/logo.svg";
  const privacyHref = `${basePath}/privacy-policy`;
  const contactHref = `${basePath}/contact`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Hero Card */}
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-5">
            <img
              src={logoSrc}
              alt={`${brand.appName} logo`}
              className="h-16 w-16 rounded-2xl border border-slate-200 bg-white object-contain p-1.5 shadow-xs shrink-0 sm:h-20 sm:w-20"
            />
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: accent }}
              >
                {brand.companyName}
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                {brand.appName}
              </h1>
              <p className="mt-2 max-w-xl text-base text-slate-600">
                {brand.tagline}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {brand.description}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={privacyHref}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-xs transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent }}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Read Privacy Policy</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href={contactHref}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Mail className="h-4 w-4" />
            <span>Contact Us</span>
          </Link>

          {!basePath && brand.showCustomizerLink !== false && (
            <Link
              href="/customize"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Create &amp; Publish Live Pages</span>
            </Link>
          )}
        </div>
      </section>

      {/* Summary Cards */}
      <section className="mt-8 grid gap-6 md:grid-cols-2">
        <Link
          href={privacyHref}
          className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
              <ShieldCheck className="h-5 w-5" style={{ color: accent }} />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Privacy Policy
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Transparent disclosure of data collection, third-party services, retention, and user rights for {brand.appName}.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Updated {formatReadableDate(brand.lastUpdated)}
            </span>
            {privacy.userRights.gdpr && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1">GDPR</span>
            )}
            {privacy.userRights.ccpa && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1">CCPA</span>
            )}
          </div>
        </Link>

        <Link
          href={contactHref}
          className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
              <Mail className="h-5 w-5" style={{ color: accent }} />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Contact &amp; Support
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Reach {brand.companyName} for customer support, data deletion requests, or general questions.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
            {contact.email && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1">
                {contact.email}
              </span>
            )}
            {contact.responseTime && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1">
                {contact.responseTime}
              </span>
            )}
          </div>
        </Link>
      </section>
    </div>
  );
}
