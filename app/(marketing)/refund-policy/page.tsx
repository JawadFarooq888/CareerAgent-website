import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: `Refund policy for ${siteConfig.name} career services.`,
  alternates: {
    canonical: "/refund-policy",
  },
};

// Refreshed on demand when page content changes in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export default function RefundPolicyPage() {
  return <LegalPage title="Refund Policy" updatedKey="legal.refund.updated" bodyKey="legal.refund.body" />;
}
