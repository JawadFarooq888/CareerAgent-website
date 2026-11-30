import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { PublishedBadge } from "@/components/admin/PublishedBadge";
import { prisma } from "@/lib/prisma";
import { deleteFaq } from "@/lib/actions/faqs";

export default async function AdminFaqsPage() {
  let faqs: Awaited<ReturnType<typeof prisma.faq.findMany>> = [];
  let dbError = false;

  try {
    faqs = await prisma.faq.findMany({ orderBy: { order: "asc" } });
  } catch {
    dbError = true;
  }

  return (
    <>
      <AdminPageHeader
        title="FAQs"
        description="Questions shown on the FAQs page, the homepage and the Pricing page."
        action={
          <Link
            href="/admin/faqs/new"
            className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus size={16} /> New FAQ
          </Link>
        }
      />

      {dbError ? (
        <p className="text-sm text-amber-700">Database not connected.</p>
      ) : faqs.length === 0 ? (
        <p className="text-sm text-ink-900/70">No FAQs yet.</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/5 bg-mist-50 text-xs uppercase tracking-wide text-ink-900/70">
              <tr>
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Question</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {faqs.map((faq) => (
                <tr key={faq.id} className="hover:bg-mist-50">
                  <td className="px-5 py-3.5 text-ink-900/70">{faq.order}</td>
                  <td className="px-5 py-3.5 font-medium text-ink-950">{faq.question}</td>
                  <td className="px-5 py-3.5">
                    <PublishedBadge published={faq.published} />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-3">
                      <Link
                        href={`/admin/faqs/${faq.id}/edit`}
                        className="text-ink-900/70 hover:text-brand-600"
                        aria-label="Edit"
                      >
                        <Pencil size={16} />
                      </Link>
                      <form
                        action={async () => {
                          "use server";
                          await deleteFaq(faq.id);
                        }}
                      >
                        <button type="submit" className="text-ink-900/70 hover:text-red-600" aria-label="Delete">
                          <Trash2 size={16} />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
