"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, ShieldCheck, SlidersHorizontal, Home } from "lucide-react";
import { SiteConfig } from "@/lib/config";

interface SiteShellProps {
  config: SiteConfig;
  logoOverride?: string;
  children: React.ReactNode;
  hideNavInPreview?: boolean;
  basePath?: string;
  isRootLayout?: boolean;
}

export function SiteShell({
  config,
  logoOverride,
  children,
  hideNavInPreview = false,
  basePath = "",
  isRootLayout = false,
}: SiteShellProps) {
  const pathname = usePathname();
  if (isRootLayout && pathname?.startsWith("/p/")) {
    return <>{children}</>;
  }

  const logoSrc = logoOverride || config.brand.logoPath || "/logo.svg";
  const accent = config.brand.accentColor || "#2563eb";
  const currentYear = new Date().getFullYear();

  const homeHref = basePath || "/";
  const privacyHref = `${basePath}/privacy-policy`;
  const contactHref = `${basePath}/contact`;

  const navItems = [
    { href: homeHref, label: "Overview", icon: Home, exact: true },
    { href: privacyHref, label: "Privacy Policy", icon: ShieldCheck, exact: false },
    { href: contactHref, label: "Contact Us", icon: Mail, exact: false },
  ];

  return (
    <div
      className="min-h-screen flex flex-col bg-slate-50 text-slate-900"
      style={{ ["--brand-accent" as string]: accent }}
    >
      {!hideNavInPreview && (
        <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <Link
              href={homeHref}
              className="flex items-center gap-3 min-w-0 group"
            >
              <img
                src={logoSrc}
                alt={`${config.brand.appName} logo`}
                className="h-9 w-9 rounded-xl object-contain border border-slate-200 bg-white p-0.5 shadow-xs shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-slate-700">
                  {config.brand.appName}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {config.brand.companyName}
                </p>
              </div>
            </Link>

            <nav className="flex items-center gap-1 sm:gap-2">
              {navItems.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname?.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </Link>
                );
              })}

              {config.brand.showCustomizerLink !== false && (
                <Link
                  href="/customize"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors ${
                    pathname?.startsWith("/customize")
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4 shrink-0" />
                  <span className="hidden md:inline">Customize</span>
                </Link>
              )}
            </nav>
          </div>
        </header>
      )}

      <main className="flex-1">{children}</main>

      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src={logoSrc}
              alt={`${config.brand.appName} logo`}
              className="h-6 w-6 rounded-md object-contain border border-slate-200 bg-white p-0.5"
            />
            <span>
              &copy; {currentYear} {config.brand.companyName}. All rights reserved.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href={privacyHref} className="hover:text-slate-900">
              Privacy Policy
            </Link>
            <Link href={contactHref} className="hover:text-slate-900">
              Contact Us
            </Link>
            {config.contact.email && (
              <a
                href={`mailto:${config.contact.email}`}
                className="hover:text-slate-900"
              >
                {config.contact.email}
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
