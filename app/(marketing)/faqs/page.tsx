import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { CTASection } from "@/components/marketing/CTASection";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { JsonLd } from "@/components/marketing/JsonLd";
import { getFaqs } from "@/lib/site-data";
import { getPageText } from "@/lib/page-content";

// Refreshed on demand when FAQs change in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers to common questions about reverse recruiting, pricing, timelines, and how the process works.",
  alternates: {
    canonical: "/faqs",
  },
};

export default async function FaqsPage() {
  const [faqs, { t }] = await Promise.all([getFaqs(), getPageText()]);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />
      <PageHero
        eyebrow={t("faqs.hero.eyebrow")}
        title={t("faqs.hero.title")}
        description={t("faqs.hero.description")}
      />

      <section className="bg-white py-20 sm:py-28">
        <div className="container-page mx-auto max-w-3xl">
          <FaqAccordion items={faqs} />
        </div>
      </section>

      <CTASection title={t("faqs.cta.title")} description={t("faqs.cta.description")} />
    </>
  );
}
