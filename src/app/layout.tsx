import type { Metadata } from "next";
import "./globals.css";
import { defaultSiteConfig } from "@/lib/config";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = {
  title: {
    default: `${defaultSiteConfig.brand.appName} — Privacy & Support`,
    template: `%s | ${defaultSiteConfig.brand.appName}`,
  },
  description: defaultSiteConfig.brand.description,
  icons: {
    icon: defaultSiteConfig.brand.logoPath || "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <SiteShell config={defaultSiteConfig} isRootLayout>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
