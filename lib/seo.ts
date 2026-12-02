import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

// Search results show about 60 characters of a title and about 160 of a
// description. Longer text is cut off, so we keep within those limits.
export const TITLE_SUFFIX = ` | ${siteConfig.name}`;
export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 160;
export const DEFAULT_OG_IMAGE = "/opengraph-image";

// Shorten at a word boundary, adding "…" if anything was cut.
export function clip(text: string, max = MAX_DESCRIPTION): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1).replace(/\s+\S*$/, "");
  return `${cut || clean.slice(0, max - 1)}…`;
}

// Used when a page has a title tag that, with " | CareerAgent", would be too long.
export function fullTitle(title: string): { text: string; absolute: boolean } {
  const absolute = title.length + TITLE_SUFFIX.length > MAX_TITLE;
  return { text: absolute ? title : `${title}${TITLE_SUFFIX}`, absolute };
}

export type PageSeo = {
  path: string;
  title: string;
  description: string;
};

// Complete metadata for one page: title, description, canonical URL and the
// Open Graph / Twitter tags used when the page is shared. Every page sets its
// own, otherwise it would inherit the homepage's share text.
export function buildMetadata({
  path,
  title,
  description,
  image,
  type = "website",
  publishedTime,
}: PageSeo & {
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const { text, absolute } = fullTitle(title);
  const desc = clip(description);
  const images = [{ url: image ?? DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: text }];

  return {
    title: absolute ? { absolute: title } : title,
    description: desc,
    alternates: { canonical: path },
    openGraph:
      type === "article"
        ? { type: "article", url: path, siteName: siteConfig.name, title: text, description: desc, images, publishedTime }
        : { type: "website", url: path, siteName: siteConfig.name, title: text, description: desc, images },
    twitter: { card: "summary_large_image", title: text, description: desc, images: [images[0].url] },
  };
}

// Titles and descriptions for the fixed pages. Titles name what the page is
// about (not just "Blog"), which helps both ranking and click-through.
export const pageSeo = {
  about: {
    path: "/about",
    title: "About Me — Your Personal Career Agent",
    description:
      "Meet the career agent behind CareerAgent and learn how insider hiring knowledge helps professionals get noticed, interview well and land offers faster.",
  },
  services: {
    path: "/services",
    title: "Resume, LinkedIn & Interview Coaching Services",
    description:
      "Reverse recruiting, resume writing, LinkedIn optimization, interview coaching and more — full-service career support to help you get hired faster.",
  },
  pricing: {
    path: "/pricing",
    title: "Career Services Pricing & Packages",
    description:
      "Transparent pricing for reverse recruiting, resume writing, LinkedIn optimization and career consulting packages. Book a free consultation to find your fit.",
  },
  testimonials: {
    path: "/testimonials",
    title: "Client Success Stories & Results",
    description:
      "Real results from clients who worked with CareerAgent to land interviews and job offers faster.",
  },
  blog: {
    path: "/blog",
    title: "Career Advice & Job Search Tips Blog",
    description:
      "Practical job search advice: resume tips, LinkedIn optimization, interview preparation, salary negotiation, and more.",
  },
  faqs: {
    path: "/faqs",
    title: "Reverse Recruiting FAQs: Process & Pricing",
    description:
      "Answers to common questions about reverse recruiting, pricing, timelines, and how the process works.",
  },
  contact: {
    path: "/contact",
    title: "Contact Us — Talk to a Career Agent",
    description:
      "Have a question about your job search? Contact CareerAgent and get a reply within one business day.",
  },
  book: {
    path: "/book-consultation",
    title: "Book a Free Career Consultation",
    description:
      "Schedule your free consultation to discuss your job search goals and find the right service package.",
  },
  privacy: {
    path: "/privacy-policy",
    title: "Privacy Policy",
    description:
      "How CareerAgent collects, uses and protects your personal information, including cookies, payments, data retention and your privacy rights.",
  },
  terms: {
    path: "/terms-conditions",
    title: "Terms & Conditions",
    description:
      "The terms that apply when you use the CareerAgent website and buy our career services, including payments, subscriptions, refunds and liability.",
  },
  refund: {
    path: "/refund-policy",
    title: "Refund Policy",
    description: `CareerAgent's refund policy: request a full refund within ${siteConfig.legal.refundWindowDays} days of any payment, through Paddle or by email.`,
  },
} satisfies Record<string, PageSeo>;

export const homeSeo = {
  title: `${siteConfig.name} — Reverse Recruiting & Personal Career Agent`,
  description:
    "Your personal career agent: hands-on job search support, resume and LinkedIn optimization, and interview coaching to help you land offers faster.",
};
