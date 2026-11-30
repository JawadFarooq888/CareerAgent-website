import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { PublishedBadge } from "@/components/admin/PublishedBadge";
import { iconMap } from "@/components/marketing/icon-map";
import { prisma } from "@/lib/prisma";
import { deleteService } from "@/lib/actions/services";

export default async function AdminServicesPage() {
  let services: Awaited<ReturnType<typeof prisma.service.findMany>> = [];
  let dbError = false;

  try {
    services = await prisma.service.findMany({ orderBy: { order: "asc" } });
  } catch {
    dbError = true;
  }

  return (
    <>
      <AdminPageHeader
        title="Services"
        description="Services shown on the Services page, the homepage (first 6) and in the footer."
        action={
          <Link
            href="/admin/services/new"
            className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus size={16} /> New Service
          </Link>
        }
      />

      {dbError ? (
        <p className="text-sm text-amber-700">Database not connected.</p>
      ) : services.length === 0 ? (
        <p className="text-sm text-ink-900/70">No services yet.</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/5 bg-mist-50 text-xs uppercase tracking-wide text-ink-900/70">
              <tr>
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Service</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {services.map((service) => {
                const Icon = iconMap[service.icon] ?? iconMap.Target;
                return (
                  <tr key={service.id} className="hover:bg-mist-50">
                    <td className="px-5 py-3.5 text-ink-900/70">{service.order}</td>
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-3 font-medium text-ink-950">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mist-100 text-brand-600">
                          <Icon size={16} />
                        </span>
                        {service.title}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <PublishedBadge published={service.published} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-3">
                        <Link
                          href={`/admin/services/${service.id}/edit`}
                          className="text-ink-900/70 hover:text-brand-600"
                          aria-label="Edit"
                        >
                          <Pencil size={16} />
                        </Link>
                        <form
                          action={async () => {
                            "use server";
                            await deleteService(service.id);
                          }}
                        >
                          <button type="submit" className="text-ink-900/70 hover:text-red-600" aria-label="Delete">
                            <Trash2 size={16} />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
