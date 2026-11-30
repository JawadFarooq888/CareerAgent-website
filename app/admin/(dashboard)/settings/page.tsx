import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSiteSettings } from "@/lib/site-data";
import { siteConfig } from "@/lib/site-config";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <AdminPageHeader
        title="Site Settings"
        description="Contact details and social links shown across the website."
      />
      <SettingsForm initial={settings} />
      <p className="mt-6 max-w-3xl text-xs text-ink-900/70">
        Note: new-inquiry notification emails are still sent to {siteConfig.email}. Changing the
        email above only changes what visitors see.
      </p>
    </>
  );
}
