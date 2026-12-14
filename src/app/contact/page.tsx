import type { Metadata } from "next";
import { defaultSiteConfig } from "@/lib/config";
import { ContactUsView } from "@/components/ContactUsView";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact ${defaultSiteConfig.brand.companyName} for ${defaultSiteConfig.brand.appName} support and privacy inquiries.`,
};

export default function ContactPage() {
  return <ContactUsView config={defaultSiteConfig} />;
}
