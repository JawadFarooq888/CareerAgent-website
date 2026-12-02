import { buildMetadata, pageSeo } from "@/lib/seo";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata = buildMetadata(pageSeo.refund);

// Refreshed on demand when page content changes in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export default function RefundPolicyPage() {
  return <LegalPage title="Refund Policy" updatedKey="legal.refund.updated" bodyKey="legal.refund.body" />;
}
