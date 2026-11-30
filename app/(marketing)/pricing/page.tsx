import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/PageHero";
import { PricingCard } from "@/components/marketing/PricingCard";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { FadeIn } from "@/components/marketing/FadeIn";
import { JsonLd } from "@/components/marketing/JsonLd";
import { getFaqs, getPricingPackages } from "@/lib/site-data";
import { getPageText } from "@/lib/page-content";
import { siteConfig } from "@/lib/site-config";

// Refreshed on demand when packages change in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Pricing",
  description: "Transparent pricing for reverse recruiting, resume writing, and career consulting packages.",
  alternates: {
    canonical: "/pricing",
  },
};

export default async function PricingPage() {
  const [pricingPackages, faqs, { t }] = await Promise.all([
    getPricingPackages(),
    getFaqs(),
    getPageText(),
  ]);
  const pricingJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Career Coaching and Reverse Recruiting",
    provider: {
      "@type": "ProfessionalService",
      name: siteConfig.name,
    },
    areaServed: {
      "@type": "Country",
      name: "United States",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Pricing Packages",
      itemListElement: pricingPackages
        .filter((pkg) => /^\$\s*[\d,]+(\.\d+)?$/.test(pkg.price.trim()))
        .map((pkg) => ({
          "@type": "Offer",
          name: pkg.name,
          price: pkg.price.replace(/[^\d.]/g, ""),
          priceCurrency: "USD",
          description: pkg.description,
        })),
    },
  };

  return (
    <>
      <JsonLd data={pricingJsonLd} />
      <PageHero
        eyebrow={t("pricing.hero.eyebrow")}
        title={t("pricing.hero.title")}
        description={t("pricing.hero.description")}
      />

      <FadeIn>
        <section className="bg-white py-20 sm:py-28">
          <div className="container-page grid gap-8 lg:grid-cols-3">
            {pricingPackages.map((pkg, i) => (
              <PricingCard key={`${pkg.name}-${i}`} {...pkg} />
            ))}
          </div>
        </section>
      </FadeIn>

      <FadeIn>
        {faqs.length > 0 && (
          <section className="bg-mist-50 py-20 sm:py-28">
            <div className="container-page mx-auto max-w-3xl">
              <h2 className="text-center text-2xl font-bold text-ink-950 sm:text-3xl">
                {t("pricing.faqTitle")}
              </h2>
              <div className="mt-10">
                <FaqAccordion items={faqs.slice(0, 3)} />
              </div>
            </div>
          </section>
        )}
      </FadeIn>
    </>
  );
}
