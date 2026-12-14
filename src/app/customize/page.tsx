import type { Metadata } from "next";
import { defaultSiteConfig } from "@/lib/config";
import { CustomizerStudio } from "@/components/CustomizerStudio";

export const metadata: Metadata = {
  title: "Customize Site Content",
  description:
    "Edit your brand info, logo, contact details, and privacy policy content with live preview.",
};

export default function CustomizePage() {
  return <CustomizerStudio initialConfig={defaultSiteConfig} />;
}
