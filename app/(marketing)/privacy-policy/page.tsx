import { buildMetadata, pageSeo } from "@/lib/seo";
import { LegalPage } from "@/components/marketing/LegalPage";

export const metadata = buildMetadata(pageSeo.privacy);

// Refreshed on demand when page content changes in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export default function PrivacyPolicyPage() {
  return <LegalPage title="Privacy Policy" updatedKey="legal.privacy.updated" bodyKey="legal.privacy.body" />;
}
