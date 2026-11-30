import { Download, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { prisma } from "@/lib/prisma";
import { deleteSubscriber } from "@/lib/actions/subscribers";

export default async function AdminNewsletterPage() {
  let subscribers: Awaited<ReturnType<typeof prisma.newsletterSubscriber.findMany>> = [];
  let dbError = false;

  try {
    subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { subscribedAt: "desc" } });
  } catch {
    dbError = true;
  }

  return (
    <>
      <AdminPageHeader
        title="Newsletter"
        description={
          dbError
            ? "People who signed up for career tips."
            : `${subscribers.length} ${subscribers.length === 1 ? "person has" : "people have"} signed up for career tips.`
        }
        action={
          subscribers.length > 0 && (
            <a
              href="/admin/newsletter/export"
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <Download size={16} /> Download CSV
            </a>
          )
        }
      />

      {dbError ? (
        <p className="text-sm text-amber-700">Database not connected.</p>
      ) : subscribers.length === 0 ? (
        <p className="text-sm text-ink-900/70">No subscribers yet.</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/5 bg-mist-50 text-xs uppercase tracking-wide text-ink-900/70">
              <tr>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Signed up</th>
                <th className="px-5 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {subscribers.map((s) => (
                <tr key={s.id} className="hover:bg-mist-50">
                  <td className="px-5 py-3.5 font-medium text-ink-950">{s.email}</td>
                  <td className="px-5 py-3.5 text-ink-900/70">
                    {s.subscribedAt.toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-5 py-3.5">
                    <form
                      action={async () => {
                        "use server";
                        await deleteSubscriber(s.id);
                      }}
                      className="flex justify-end"
                    >
                      <button type="submit" className="text-ink-900/70 hover:text-red-600" aria-label={`Remove ${s.email}`}>
                        <Trash2 size={16} />
                      </button>
                    </form>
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
