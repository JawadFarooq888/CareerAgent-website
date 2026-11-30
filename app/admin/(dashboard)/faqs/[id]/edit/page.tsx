import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { FaqForm } from "@/components/admin/FaqForm";
import { updateFaq } from "@/lib/actions/faqs";
import { prisma } from "@/lib/prisma";

export default async function EditFaqPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const faq = await prisma.faq.findUnique({ where: { id } });
  if (!faq) notFound();

  return (
    <>
      <AdminPageHeader title="Edit FAQ" />
      <FaqForm action={updateFaq.bind(null, id)} initial={faq} submitLabel="Save Changes" />
    </>
  );
}
