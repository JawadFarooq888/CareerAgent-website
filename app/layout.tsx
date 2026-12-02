import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/lib/site-config";
import { getSiteSettings } from "@/lib/site-data";
import { DEFAULT_OG_IMAGE, homeSeo } from "@/lib/seo";
import { Analytics } from "@/components/marketing/Analytics";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Defaults for the homepage and any page that doesn't set its own. Pages use
// buildMetadata() in lib/seo.ts so they never inherit the homepage's share text.
export async function generateMetadata(): Promise<Metadata> {
  // The Google Search Console code is set in Admin → Site Settings.
  const { gscVerification } = await getSiteSettings();
  const images = [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: siteConfig.name }];

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: homeSeo.title,
      template: `%s | ${siteConfig.name}`,
    },
    description: homeSeo.description,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      siteName: siteConfig.name,
      title: homeSeo.title,
      description: homeSeo.description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: homeSeo.title,
      description: homeSeo.description,
      images: [DEFAULT_OG_IMAGE],
    },
    verification: gscVerification ? { google: gscVerification } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#e3f4f1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand-600 focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
