import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getTestimonials } from "@/lib/site-data";
import { getPageText } from "@/lib/page-content";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { TestimonialCard } from "@/components/marketing/TestimonialCard";

export async function TestimonialsPreview() {
  const [all, { t }] = await Promise.all([getTestimonials(), getPageText()]);
  const testimonials = all.slice(0, 6);
  if (testimonials.length === 0) return null;

  return (
    <section className="bg-mist-50 py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          eyebrow={t("home.testimonials.eyebrow")}
          title={t("home.testimonials.title")}
          description={t("home.testimonials.description")}
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item, i) => (
            <TestimonialCard key={`${item.name}-${i}`} {...item} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/testimonials"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            {t("home.testimonials.link")} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
