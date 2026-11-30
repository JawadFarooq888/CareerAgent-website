import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { FaqForm } from "@/components/admin/FaqForm";
import { createFaq } from "@/lib/actions/faqs";

export default function NewFaqPage() {
  return (
    <>
      <AdminPageHeader title="New FAQ" />
      <FaqForm action={createFaq} submitLabel="Create FAQ" />
    </>
  );
}
