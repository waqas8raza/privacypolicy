import type { Metadata } from "next";
import { defaultSiteConfig } from "@/lib/config";
import { PrivacyPolicyView } from "@/components/PrivacyPolicyView";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${defaultSiteConfig.brand.appName} by ${defaultSiteConfig.brand.companyName}.`,
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyView config={defaultSiteConfig} />;
}
