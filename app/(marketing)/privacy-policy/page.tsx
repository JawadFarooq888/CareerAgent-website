import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${siteConfig.name}.`,
  alternates: {
    canonical: "/privacy-policy",
  },
};

// Refreshed on demand when page content changes in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export default function PrivacyPolicyPage() {
  return <LegalPage title="Privacy Policy" updatedKey="legal.privacy.updated" bodyKey="legal.privacy.body" />;
}
