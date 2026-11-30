import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getServices } from "@/lib/site-data";
import { iconMap } from "@/components/marketing/icon-map";
import { SectionHeading } from "@/components/marketing/SectionHeading";

export async function ServicesGrid({ limit }: { limit?: number }) {
  const services = await getServices();
  const items = limit ? services.slice(0, limit) : services;
  if (items.length === 0) return null;

  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          eyebrow="What I Offer"
          title="Career services built to get you hired"
          description="Every engagement is tailored to your background and goals — from a single resume rewrite to full done-for-you application management."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((service) => {
            const Icon = iconMap[service.icon] ?? iconMap.Target;
            return (
              <Link
                key={service.slug}
                href={`/services#${service.slug}`}
                className="group flex flex-col rounded-2xl border border-black/5 bg-white p-7 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-mist-100 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-semibold text-ink-950">{service.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-900/70">
                  {service.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
                  Learn more{" "}
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>

        {limit && (
          <div className="mt-12 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              View all services <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
