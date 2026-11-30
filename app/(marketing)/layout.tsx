import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { FloatingActions } from "@/components/marketing/FloatingActions";
import { StickyMobileCTA } from "@/components/marketing/StickyMobileCTA";
import { JsonLd } from "@/components/marketing/JsonLd";
import { siteConfig } from "@/lib/site-config";
import { getSiteSettings } from "@/lib/site-data";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    email: settings.email,
    telephone: settings.phone || undefined,
    areaServed: {
      "@type": "Country",
      name: "United States",
    },
    priceRange: "$249-$799",
    founder: {
      "@type": "Person",
      name: siteConfig.ownerName,
      jobTitle: siteConfig.ownerTitle,
    },
    sameAs: [settings.linkedin, settings.twitter, settings.instagram].filter(Boolean),
  };

  return (
    <>
      <JsonLd data={organizationJsonLd} />
      <Navbar />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <FloatingActions phone={settings.phone} whatsappNumber={settings.whatsappNumber} />
      <StickyMobileCTA />
    </>
  );
}
