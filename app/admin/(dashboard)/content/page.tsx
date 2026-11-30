import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { prisma } from "@/lib/prisma";
import { CONTENT_PREFIX, contentSections } from "@/lib/page-content-registry";

export default async function AdminPageContentPage() {
  let editedKeys = new Set<string>();
  try {
    const rows = await prisma.contentBlock.findMany({
      where: { key: { startsWith: CONTENT_PREFIX } },
      select: { key: true },
    });
    editedKeys = new Set(rows.map((r) => r.key.slice(CONTENT_PREFIX.length)));
  } catch {
    // Show the list anyway; counts just stay at zero.
  }

  const pages = [...new Set(contentSections.map((s) => s.page))];

  return (
    <>
      <AdminPageHeader
        title="Page Content"
        description="Edit any text on the website. Pick the part of the site you want to change."
      />

      <div className="max-w-3xl space-y-8">
        {pages.map((page) => (
          <section key={page}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-900/70">{page}</h2>
            <ul className="divide-y divide-black/5 overflow-hidden rounded-2xl border border-black/5 bg-white">
              {contentSections
                .filter((s) => s.page === page)
                .map((section) => {
                  const edited = section.fields.filter((f) => editedKeys.has(f.key)).length;
                  return (
                    <li key={section.id}>
                      <Link
                        href={`/admin/content/${section.id}`}
                        className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-mist-50"
                      >
                        <span>
                          <span className="block text-sm font-medium text-ink-950">{section.title}</span>
                          <span className="text-xs text-ink-900/70">
                            {section.fields.length} {section.fields.length === 1 ? "field" : "fields"}
                            {edited > 0 && ` · ${edited} edited`}
                          </span>
                        </span>
                        <ChevronRight size={16} className="shrink-0 text-ink-900/70" />
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
