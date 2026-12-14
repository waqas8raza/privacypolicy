import {
  SiteConfig,
  formatReadableDate,
  getPrivacyContactEmail,
  isCustomPolicyMode,
} from "./config";

export type CustomPolicyBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

export function parseCustomPolicyBlocks(rawText: string): CustomPolicyBlock[] {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const chunks = normalized.split(/\n{2,}/);
  const blocks: CustomPolicyBlock[] = [];

  for (const chunk of chunks) {
    const lines = chunk
      .split("\n")
      .map((line) => line.trimEnd())
      .filter((line) => line.trim().length > 0);
    if (lines.length === 0) continue;

    let currentPara: string[] = [];
    let currentList: string[] = [];

    const flushPara = () => {
      if (currentPara.length > 0) {
        blocks.push({ type: "paragraph", text: currentPara.join("\n") });
        currentPara = [];
      }
    };

    const flushList = () => {
      if (currentList.length > 0) {
        blocks.push({ type: "list", items: currentList });
        currentList = [];
      }
    };

    for (const line of lines) {
      const trimmed = line.trim();
      const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
      const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);

      if (headingMatch) {
        flushPara();
        flushList();
        blocks.push({ type: "heading", text: headingMatch[1].trim() });
      } else if (bulletMatch) {
        flushPara();
        currentList.push(bulletMatch[1].trim());
      } else {
        flushList();
        currentPara.push(trimmed);
      }
    }

    flushPara();
    flushList();
  }

  return blocks;
}

export interface PolicyLink {
  label: string;
  url: string;
}

export interface PolicySection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  links?: PolicyLink[];
}

const DATA_CATEGORY_DESCRIPTIONS: Array<{
  key: keyof Omit<SiteConfig["privacy"]["dataCollected"], "customItems">;
  label: string;
  detail: string;
}> = [
  {
    key: "personalInfo",
    label: "Personal & Account Information",
    detail:
      "Details you voluntarily provide such as your name, email address, or profile details when creating an account or contacting support.",
  },
  {
    key: "deviceInfo",
    label: "Device Information",
    detail:
      "Technical attributes such as device model, operating system version, language settings, and unique device identifiers.",
  },
  {
    key: "usageAnalytics",
    label: "Usage & Analytics Data",
    detail:
      "Aggregated interactions with features, screen views, session duration, and performance metrics.",
  },
  {
    key: "locationData",
    label: "Location Data",
    detail:
      "Approximate or precise geographic location data, only when explicitly permitted by your device settings.",
  },
  {
    key: "cameraOrPhotos",
    label: "Camera, Media & Files",
    detail:
      "Images, files, or camera access you explicitly choose to capture or upload within the application.",
  },
  {
    key: "crashLogs",
    label: "Crash Logs & Diagnostics",
    detail:
      "Diagnostic reports, stack traces, and error telemetry collected automatically when an unexpected failure occurs.",
  },
  {
    key: "cookies",
    label: "Cookies & Local Storage",
    detail:
      "Browser cookies, session tokens, or local app storage used to remember preferences and maintain reliable sessions.",
  },
];

export function generatePolicySections(config: SiteConfig): PolicySection[] {
  const { brand, contact, privacy } = config;
  const appName = brand.appName || "Our Application";
  const companyName = brand.companyName || appName;
  const privacyEmail = getPrivacyContactEmail(config);

  const sections: PolicySection[] = [];

  // 1. Overview
  sections.push({
    id: "overview",
    title: "1. Overview",
    paragraphs: [
      `${companyName} ("we", "our", or "us") operates ${appName} (${privacy.appType || "Application"}).`,
      ...(privacy.introContent?.filter(Boolean) ?? []),
      `By accessing or using ${appName}, you agree to the collection and use of information in accordance with this Privacy Policy.`,
    ],
  });

  // 2. Information We Collect
  const collectedBullets: string[] = [];
  for (const item of DATA_CATEGORY_DESCRIPTIONS) {
    if (privacy.dataCollected[item.key]) {
      collectedBullets.push(`${item.label}: ${item.detail}`);
    }
  }
  for (const customItem of privacy.dataCollected.customItems ?? []) {
    if (customItem.trim()) {
      collectedBullets.push(customItem.trim());
    }
  }

  sections.push({
    id: "information-we-collect",
    title: "2. Information We Collect",
    paragraphs:
      collectedBullets.length > 0
        ? [
            `Depending on how you interact with ${appName}, we may collect the following categories of information:`,
          ]
        : [
            `${appName} is designed to minimize data collection. We do not collect personal information unless you voluntarily contact us directly.`,
          ],
    bullets: collectedBullets.length > 0 ? collectedBullets : undefined,
  });

  // 3. How We Use Information
  const validPurposes = (privacy.purposes ?? []).filter((p) => p.trim());
  sections.push({
    id: "how-we-use-information",
    title: "3. How We Use Your Information",
    paragraphs: [
      `${companyName} uses the collected information for clearly defined operational purposes:`,
    ],
    bullets:
      validPurposes.length > 0
        ? validPurposes
        : ["Operate, maintain, and support the core functionality of the service."],
  });

  // 4. Third-Party Services
  const services = (privacy.thirdPartyServices ?? []).filter((s) =>
    s.name.trim()
  );
  sections.push({
    id: "third-party-services",
    title: "4. Third-Party Services & SDKs",
    paragraphs:
      services.length > 0
        ? [
            `${appName} may integrate trusted third-party tools and service providers to operate core features, analytics, or diagnostics. These providers process data under their own privacy policies:`,
          ]
        : [
            `${appName} does not share your personal data with third-party advertising networks or data brokers.`,
          ],
    bullets:
      services.length > 0
        ? services.map((s) => `${s.name}: ${s.purpose}`)
        : undefined,
    links: services
      .filter((s) => s.privacyUrl.trim())
      .map((s) => ({
        label: `${s.name} Privacy Policy`,
        url: s.privacyUrl.trim(),
      })),
  });

  // 5. Data Retention & Deletion
  sections.push({
    id: "data-retention-deletion",
    title: "5. Data Retention & Deletion",
    paragraphs: [
      privacy.userRights.dataRetention ||
        "We retain data only as long as necessary to provide our services and comply with legal obligations.",
      privacy.userRights.dataDeletionInstructions ||
        `To request deletion of your data, please contact us at ${privacyEmail}.`,
    ],
  });

  // 6. Your Privacy Rights
  const rightsBullets: string[] = [
    "Access & Portability: Request a copy of the personal data we hold about you.",
    "Correction: Ask us to correct inaccurate or incomplete information.",
    "Deletion: Request permanent removal of your personal data, subject to legal retention duties.",
  ];
  if (privacy.userRights.gdpr) {
    rightsBullets.push(
      "EEA / UK Rights (GDPR): Right to restrict or object to processing, withdraw consent at any time, and lodge a complaint with a supervisory authority."
    );
  }
  if (privacy.userRights.ccpa) {
    rightsBullets.push(
      "California Rights (CCPA/CPRA): Right to know what personal information is collected, request deletion, and opt out of any sale or sharing of personal information (we do not sell personal data)."
    );
  }

  sections.push({
    id: "your-rights",
    title: "6. Your Privacy Rights",
    paragraphs: [
      `Depending on your location, you may have specific rights regarding your personal information. You can exercise any of these rights by emailing ${privacyEmail}.`,
    ],
    bullets: rightsBullets,
  });

  // 7. Children's Privacy
  const minAge = privacy.minimumAge || 13;
  sections.push({
    id: "childrens-privacy",
    title: "7. Children's Privacy",
    paragraphs: [
      `${appName} is not directed to children under the age of ${minAge}. We do not knowingly collect personally identifiable information from anyone under ${minAge}.`,
      `If you are a parent or guardian and believe your child has provided us with personal information, please contact us at ${privacyEmail} so we can promptly remove it.`,
    ],
  });

  // 8+. Custom Sections
  let sectionIndex = 8;
  for (const custom of privacy.customSections ?? []) {
    if (!custom.title.trim()) continue;
    const paragraphs = custom.content.filter((p) => p.trim());
    if (paragraphs.length === 0) continue;
    sections.push({
      id: `custom-${sectionIndex}-${custom.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}`,
      title: `${sectionIndex}. ${custom.title.trim()}`,
      paragraphs,
    });
    sectionIndex++;
  }

  // Changes & Contact
  sections.push({
    id: "changes-and-contact",
    title: `${sectionIndex}. Changes & Contact Information`,
    paragraphs: [
      `We may update this Privacy Policy from time to time. Changes take effect once posted on this page with an updated "Last Updated" date (${formatReadableDate(
        brand.lastUpdated
      )}).`,
      `This policy is governed by the laws of ${
        privacy.jurisdiction || "your applicable jurisdiction"
      }. If you have questions or requests regarding this Privacy Policy, please reach out to ${companyName}:`,
    ],
    bullets: [
      `Privacy Email: ${privacyEmail}`,
      ...(contact.email && contact.email !== privacyEmail
        ? [`General Support: ${contact.email}`]
        : []),
      ...(contact.phone ? [`Phone: ${contact.phone}`] : []),
      ...(contact.address ? [`Address: ${contact.address}`] : []),
    ],
  });

  return sections;
}

export function policyToMarkdown(config: SiteConfig): string {
  if (isCustomPolicyMode(config)) {
    const raw = config.privacy.rawPolicyContent?.trim() ?? "";
    return [
      `# Privacy Policy for ${config.brand.appName}`,
      "",
      `**Company:** ${config.brand.companyName}  `,
      `**Effective Date:** ${formatReadableDate(config.brand.effectiveDate)}  `,
      `**Last Updated:** ${formatReadableDate(config.brand.lastUpdated)}`,
      "",
      raw,
    ].join("\n");
  }

  const sections = generatePolicySections(config);
  const lines: string[] = [
    `# Privacy Policy for ${config.brand.appName}`,
    "",
    `**Company:** ${config.brand.companyName}  `,
    `**Effective Date:** ${formatReadableDate(config.brand.effectiveDate)}  `,
    `**Last Updated:** ${formatReadableDate(config.brand.lastUpdated)}`,
    "",
  ];

  for (const section of sections) {
    lines.push(`## ${section.title}`, "");
    for (const p of section.paragraphs) {
      lines.push(p, "");
    }
    if (section.bullets?.length) {
      for (const b of section.bullets) {
        lines.push(`- ${b}`);
      }
      lines.push("");
    }
    if (section.links?.length) {
      for (const l of section.links) {
        lines.push(`- [${l.label}](${l.url})`);
      }
      lines.push("");
    }
  }

  return lines.join("\n");
}
