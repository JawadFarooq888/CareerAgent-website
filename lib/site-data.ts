import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { faqs, pricingPackages, services, testimonials } from "@/lib/placeholder-data";
import { siteConfig } from "@/lib/site-config";

// Public pages read their content from the database so the admin panel
// controls it. If the database cannot be reached, the built-in content is
// shown instead so the site never renders empty.

export type FaqData = { question: string; answer: string };
export type ServiceData = { slug: string; title: string; summary: string; icon: string };

export const getFaqs = cache(async (): Promise<FaqData[]> => {
  try {
    const rows = await prisma.faq.findMany({ where: { published: true }, orderBy: { order: "asc" } });
    return rows.map(({ question, answer }) => ({ question, answer }));
  } catch (error) {
    console.error("FAQs: database unavailable, using built-in FAQs.", error);
    return faqs.map((f) => ({ ...f }));
  }
});

export const getServices = cache(async (): Promise<ServiceData[]> => {
  try {
    const rows = await prisma.service.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    });
    return rows.map(({ slug, title, summary, icon }) => ({ slug, title, summary, icon }));
  } catch (error) {
    console.error("Services: database unavailable, using built-in services.", error);
    return services.map((s) => ({ ...s }));
  }
});

export type SiteSettings = {
  ownerName: string;
  ownerTitle: string;
  notificationEmail: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  linkedin: string;
  twitter: string;
  instagram: string;
  gaMeasurementId: string;
  gscVerification: string;
};

export const SETTINGS_PREFIX = "settings.";
export const SETTINGS_KEYS = [
  "ownerName",
  "ownerTitle",
  "notificationEmail",
  "email",
  "phone",
  "whatsappNumber",
  "address",
  "linkedin",
  "twitter",
  "instagram",
  "gaMeasurementId",
  "gscVerification",
] as const satisfies readonly (keyof SiteSettings)[];

export const defaultSiteSettings: SiteSettings = {
  ownerName: siteConfig.ownerName,
  ownerTitle: siteConfig.ownerTitle,
  notificationEmail: siteConfig.email,
  email: siteConfig.email,
  phone: siteConfig.phone,
  whatsappNumber: siteConfig.whatsappNumber,
  address: siteConfig.address,
  linkedin: siteConfig.social.linkedin,
  twitter: siteConfig.social.twitter,
  instagram: siteConfig.social.instagram,
  // Can also be set with environment variables; the admin panel overrides them.
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_ID ?? "",
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? "",
};

// Values saved in the admin panel override the defaults in site-config.ts.
// A saved empty value is kept (e.g. to hide a social link).
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const rows = await prisma.contentBlock.findMany({
      where: { key: { startsWith: SETTINGS_PREFIX } },
    });
    const settings = { ...defaultSiteSettings };
    for (const { key, value } of rows) {
      const name = key.slice(SETTINGS_PREFIX.length);
      if ((SETTINGS_KEYS as readonly string[]).includes(name)) {
        settings[name as keyof SiteSettings] = value;
      }
    }
    return settings;
  } catch (error) {
    console.error("Settings: database unavailable, using defaults.", error);
    return { ...defaultSiteSettings };
  }
});

export type PricingPackageData = {
  name: string;
  price: string;
  billingNote: string | null;
  description: string | null;
  features: readonly string[];
  highlighted: boolean;
  ctaText: string;
  paddlePriceId: string | null;
};

export type TestimonialData = {
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
};

export async function getPricingPackages(): Promise<PricingPackageData[]> {
  try {
    const rows = await prisma.pricingPackage.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    });
    return rows.map((row) => ({
      name: row.name,
      price: row.price,
      billingNote: row.billingNote,
      description: row.description,
      features: row.features,
      highlighted: row.highlighted,
      ctaText: row.ctaText,
      paddlePriceId: row.paddlePriceId,
    }));
  } catch (error) {
    console.error("Pricing: database unavailable, using built-in packages.", error);
    return pricingPackages.map((pkg) => ({ ...pkg }));
  }
}

export async function getTestimonials(): Promise<TestimonialData[]> {
  try {
    const rows = await prisma.testimonial.findMany({
      where: { published: true },
      orderBy: { createdAt: "asc" },
    });
    return rows.map((row) => ({
      name: row.name,
      role: row.role ?? "",
      company: row.company ?? "",
      quote: row.quote,
      rating: row.rating,
    }));
  } catch (error) {
    console.error("Testimonials: database unavailable, using built-in testimonials.", error);
    return testimonials.map((t) => ({ ...t }));
  }
}
