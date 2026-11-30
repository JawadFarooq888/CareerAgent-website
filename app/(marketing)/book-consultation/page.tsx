import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { ConsultationForm } from "@/components/marketing/ConsultationForm";
import { getPageText } from "@/lib/page-content";

export const metadata: Metadata = {
  title: "Book a Free Consultation",
  description: "Schedule your free consultation to discuss your job search goals and find the right service package.",
  alternates: {
    canonical: "/book-consultation",
  },
};

// Refreshed on demand when page content changes in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export default async function BookConsultationPage() {
  const { t } = await getPageText();

  return (
    <>
      <PageHero
        eyebrow={t("book.hero.eyebrow")}
        title={t("book.hero.title")}
        description={t("book.hero.description")}
      />

      <section className="bg-white py-20 sm:py-28">
        <div className="container-page mx-auto max-w-xl">
          <ConsultationForm title={t("book.form.title")} text={t("book.form.text")} />
        </div>
      </section>
    </>
  );
}
