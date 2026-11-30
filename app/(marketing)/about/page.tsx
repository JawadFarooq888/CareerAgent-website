import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { PageHero } from "@/components/marketing/PageHero";
import { CTASection } from "@/components/marketing/CTASection";
import { Markdown } from "@/components/marketing/Markdown";
import { getPageText } from "@/lib/page-content";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About Me",
  description: `Meet the person behind ${siteConfig.name}, helping professionals land their next role faster.`,
  alternates: {
    canonical: "/about",
  },
};

// Refreshed on demand when page content changes in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export default async function AboutPage() {
  const { t, list, settings } = await getPageText();
  const credentials = list("about.credentials");

  return (
    <>
      <PageHero
        eyebrow={t("about.hero.eyebrow")}
        title={t("about.hero.title")}
        description={t("about.hero.description")}
        avatarName={settings.ownerName}
      />

      <section className="bg-white py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-2xl font-bold text-ink-950 sm:text-3xl">{t("about.heading")}</h2>
            <div className="prose prose-neutral mt-5 max-w-none prose-p:leading-relaxed prose-p:text-ink-900/70 prose-a:text-brand-600">
              <Markdown>{t("about.body")}</Markdown>
            </div>
          </div>

          {credentials.length > 0 && (
            <div className="rounded-2xl border border-black/5 bg-mist-50 p-8">
              <h3 className="text-lg font-semibold text-ink-950">{t("about.credentials.title")}</h3>
              <ul className="mt-5 space-y-3">
                {credentials.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-ink-900/80">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-brand-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <CTASection title={t("about.cta.title")} description={t("about.cta.description")} />
    </>
  );
}
