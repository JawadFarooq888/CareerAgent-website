import { prisma } from "@/lib/prisma";
import { pricingPackages, testimonials } from "@/lib/placeholder-data";

// Public pages read pricing and testimonials from the database so the admin
// panel controls them. If the database cannot be reached, the built-in
// content is shown instead so the site never renders empty.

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
