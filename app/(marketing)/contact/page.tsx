import type { Metadata } from "next";
import { Mail, Phone, MapPin } from "lucide-react";
import { PageHero } from "@/components/marketing/PageHero";
import { ContactForm } from "@/components/marketing/ContactForm";
import { getPageText } from "@/lib/page-content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch to ask a question or discuss how CareerAgent can help with your job search.",
  alternates: {
    canonical: "/contact",
  },
};

// Refreshed on demand when settings or page content change in the admin panel; hourly as a backstop.
export const revalidate = 3600;

export default async function ContactPage() {
  const { t, settings } = await getPageText();

  return (
    <>
      <PageHero
        eyebrow={t("contact.hero.eyebrow")}
        title={t("contact.hero.title")}
        description={t("contact.hero.description")}
      />

      <section className="bg-white py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-ink-950">{t("contact.infoTitle")}</h2>
            <ul className="mt-6 space-y-5">
              <li className="flex items-start gap-3">
                <Mail size={20} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <p className="text-sm font-medium text-ink-950">Email</p>
                  <a href={`mailto:${settings.email}`} className="text-sm text-ink-900/70 hover:text-brand-600">
                    {settings.email}
                  </a>
                </div>
              </li>
              {settings.phone && (
                <li className="flex items-start gap-3">
                  <Phone size={20} className="mt-0.5 shrink-0 text-brand-500" />
                  <div>
                    <p className="text-sm font-medium text-ink-950">Phone</p>
                    <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="text-sm text-ink-900/70 hover:text-brand-600">
                      {settings.phone}
                    </a>
                  </div>
                </li>
              )}
              {settings.address && (
                <li className="flex items-start gap-3">
                  <MapPin size={20} className="mt-0.5 shrink-0 text-brand-500" />
                  <div>
                    <p className="text-sm font-medium text-ink-950">Location</p>
                    <p className="text-sm text-ink-900/70">{settings.address}</p>
                  </div>
                </li>
              )}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
