import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { updateService } from "@/lib/actions/services";
import { prisma } from "@/lib/prisma";

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service) notFound();

  return (
    <>
      <AdminPageHeader title="Edit Service" />
      <ServiceForm action={updateService.bind(null, id)} initial={service} submitLabel="Save Changes" />
    </>
  );
}
