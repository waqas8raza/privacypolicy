import rawConfig from "@config";

export interface ThirdPartyService {
  name: string;
  purpose: string;
  privacyUrl: string;
}

export interface CustomSection {
  title: string;
  content: string[];
}

export interface SiteConfig {
  brand: {
    appName: string;
    companyName: string;
    tagline: string;
    description: string;
    logoPath: string;
    accentColor: string;
    websiteUrl: string;
    effectiveDate: string;
    lastUpdated: string;
    showCustomizerLink?: boolean;
  };
  contact: {
    email: string;
    privacyEmail?: string;
    phone?: string;
    address?: string;
    businessHours?: string;
    responseTime?: string;
    formEndpoint?: string;
    socialLinks?: {
      website?: string;
      twitter?: string;
      github?: string;
      linkedin?: string;
      instagram?: string;
    };
  };
  privacy: {
    mode?: "custom" | "guided";
    rawPolicyContent?: string;
    introContent: string[];
    appType: string;
    jurisdiction: string;
    minimumAge: number;
    dataCollected: {
      personalInfo: boolean;
      deviceInfo: boolean;
      usageAnalytics: boolean;
      locationData: boolean;
      cameraOrPhotos: boolean;
      crashLogs: boolean;
      cookies: boolean;
      customItems: string[];
    };
    purposes: string[];
    thirdPartyServices: ThirdPartyService[];
    userRights: {
      gdpr: boolean;
      ccpa: boolean;
      dataRetention: string;
      dataDeletionInstructions: string;
    };
    customSections: CustomSection[];
  };
}

export const defaultSiteConfig: SiteConfig = rawConfig as SiteConfig;

export function formatReadableDate(dateStr?: string): string {
  if (!dateStr) return "Not specified";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function getPrivacyContactEmail(config: SiteConfig): string {
  return config.contact.privacyEmail?.trim() || config.contact.email.trim();
}

export function isCustomPolicyMode(config: SiteConfig): boolean {
  if (config.privacy.mode === "guided") return false;
  if (config.privacy.mode === "custom") return true;
  return Boolean(config.privacy.rawPolicyContent?.trim());
}
