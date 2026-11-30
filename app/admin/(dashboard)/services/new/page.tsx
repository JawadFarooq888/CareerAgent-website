import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { createService } from "@/lib/actions/services";

export default function NewServicePage() {
  return (
    <>
      <AdminPageHeader title="New Service" />
      <ServiceForm action={createService} submitLabel="Create Service" />
    </>
  );
}
