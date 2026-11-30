import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms & Conditions for ${siteConfig.name}.`,
  alternates: {
    canonical: "/terms-conditions",
  },
};

// Refreshed on demand when page content changes in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export default function TermsConditionsPage() {
  return (
    <LegalPage title="Terms & Conditions" updatedKey="legal.terms.updated" bodyKey="legal.terms.body" />
  );
}
