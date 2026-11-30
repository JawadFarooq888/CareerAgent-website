import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { getSiteSettings } from "@/lib/site-data";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <AdminPageHeader
        title="Site Settings"
        description="Your name, contact details, social links and where lead emails go."
      />
      <SettingsForm initial={settings} />
    </>
  );
}
