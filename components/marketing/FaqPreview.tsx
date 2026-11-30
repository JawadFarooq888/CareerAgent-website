import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFaqs } from "@/lib/site-data";
import { getPageText } from "@/lib/page-content";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";

export async function FaqPreview() {
  const [all, { t }] = await Promise.all([getFaqs(), getPageText()]);
  const faqs = all.slice(0, 4);
  if (faqs.length === 0) return null;

  return (
    <section className="bg-mist-50 py-20 sm:py-28">
      <div className="container-page mx-auto max-w-3xl">
        <SectionHeading eyebrow={t("home.faq.eyebrow")} title={t("home.faq.title")} />

        <div className="mt-10">
          <FaqAccordion items={faqs} />
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/faqs"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            {t("home.faq.link")} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
