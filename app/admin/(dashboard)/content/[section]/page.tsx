import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { PageContentForm } from "@/components/admin/PageContentForm";
import { prisma } from "@/lib/prisma";
import { CONTENT_PREFIX, contentSections } from "@/lib/page-content-registry";
import { resetPageContent, savePageContent } from "@/lib/actions/page-content";

export default async function EditPageContentPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section: sectionId } = await params;
  const section = contentSections.find((s) => s.id === sectionId);
  if (!section) notFound();

  const values: Record<string, string> = {};
  try {
    const rows = await prisma.contentBlock.findMany({
      where: { key: { in: section.fields.map((f) => `${CONTENT_PREFIX}${f.key}`) } },
    });
    for (const row of rows) values[row.key.slice(CONTENT_PREFIX.length)] = row.value;
  } catch {
    // Database unavailable: the form shows the original text.
  }

  return (
    <>
      <Link
        href="/admin/content"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-900/70 hover:text-brand-600"
      >
        <ArrowLeft size={16} /> All page content
      </Link>
      <AdminPageHeader title={`${section.page}: ${section.title}`} description={section.description} />
      <PageContentForm
        section={section}
        values={values}
        action={savePageContent.bind(null, section.id)}
        resetAction={resetPageContent.bind(null, section.id)}
      />
    </>
  );
}
