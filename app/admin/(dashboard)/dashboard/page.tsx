import Link from "next/link";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

async function getCounts() {
  try {
    const [
      inquiries,
      newInquiries,
      subscribers,
      blogPosts,
      services,
      pricingPackages,
      testimonials,
      faqs,
    ] = await Promise.all([
      prisma.contactInquiry.count(),
      prisma.contactInquiry.count({ where: { status: "NEW" } }),
      prisma.newsletterSubscriber.count(),
      prisma.blogPost.count(),
      prisma.service.count(),
      prisma.pricingPackage.count(),
      prisma.testimonial.count(),
      prisma.faq.count(),
    ]);
    return {
      ok: true as const,
      inquiries,
      newInquiries,
      subscribers,
      blogPosts,
      services,
      pricingPackages,
      testimonials,
      faqs,
    };
  } catch {
    return { ok: false as const };
  }
}

export default async function AdminDashboardPage() {
  const counts = await getCounts();

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description="Click a card to manage that part of the website."
        action={
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-full border border-brand-600 bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 hover:bg-mist-100"
          >
            View Website <ExternalLink size={14} />
          </Link>
        }
      />

      {!counts.ok ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-800">
          <AlertTriangle size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Database not connected</p>
            <p className="mt-1 text-sm">
              Set a valid <code>DATABASE_URL</code> in your environment and run{" "}
              <code>npx prisma migrate deploy</code> to enable the admin panel and lead capture
              forms.
            </p>
          </div>
        </div>
      ) : (
        <>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-900/70">Leads</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard href="/admin/inquiries" label="New Inquiries" value={counts.newInquiries} highlight />
            <StatCard href="/admin/inquiries" label="Total Inquiries" value={counts.inquiries} />
            <StatCard href="/admin/newsletter" label="Newsletter Subscribers" value={counts.subscribers} />
          </div>

          <h2 className="mb-3 mt-10 text-sm font-semibold uppercase tracking-wide text-ink-900/70">
            Website content
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard href="/admin/blog" label="Blog Posts" value={counts.blogPosts} />
            <StatCard href="/admin/services" label="Services" value={counts.services} />
            <StatCard href="/admin/pricing" label="Pricing Packages" value={counts.pricingPackages} />
            <StatCard href="/admin/testimonials" label="Testimonials" value={counts.testimonials} />
            <StatCard href="/admin/faqs" label="FAQs" value={counts.faqs} />
            <StatCard href="/admin/content" label="Page Text (headlines, About, legal…)" value="Edit" />
            <StatCard href="/admin/settings" label="Contact & Social Links" value="Edit" />
          </div>
        </>
      )}
    </>
  );
}

function StatCard({
  href,
  label,
  value,
  highlight,
}: {
  href: string;
  label: string;
  value: number | string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        highlight
          ? "rounded-2xl border border-brand-500/30 bg-brand-500/10 p-6 transition-shadow hover:shadow-md"
          : "rounded-2xl border border-black/5 bg-white p-6 transition-shadow hover:shadow-md"
      }
    >
      <p className="text-3xl font-bold text-ink-950">{value}</p>
      <p className="mt-1 text-sm text-ink-900/70">{label}</p>
    </Link>
  );
}
