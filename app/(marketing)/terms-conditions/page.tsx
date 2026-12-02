import { buildMetadata, pageSeo } from "@/lib/seo";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata = buildMetadata(pageSeo.terms);

// Refreshed on demand when page content changes in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export default function TermsConditionsPage() {
  return (
    <LegalPage title="Terms & Conditions" updatedKey="legal.terms.updated" bodyKey="legal.terms.body" />
  );
}
