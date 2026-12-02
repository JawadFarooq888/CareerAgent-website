import { z } from "zod";
import { iconMap } from "@/components/marketing/icon-map";

export const faqSchema = z.object({
  question: z.string().trim().min(5, "Question is required.").max(300, "Question is too long."),
  answer: z.string().trim().min(10, "Answer is required.").max(3000, "Answer is too long."),
  order: z.coerce.number().int().default(0),
  published: z.boolean(),
});

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export const serviceSchema = z
  .object({
    title: z.string().trim().min(3, "Title is required.").max(100, "Title is too long."),
    // Optional: generated from the title when left blank.
    slug: z.string().trim().optional(),
    summary: z.string().trim().min(10, "Summary is required.").max(500, "Summary is too long."),
    icon: z
      .string()
      .refine((value) => value in iconMap, "Please choose an icon from the list."),
    order: z.coerce.number().int().default(0),
    published: z.boolean(),
  })
  .transform((data) => ({ ...data, slug: data.slug || slugify(data.title) }))
  .refine((data) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug), {
    message: "Link name must be lowercase letters, numbers and hyphens.",
    path: ["slug"],
  });

// Only https links are allowed so nothing like "javascript:" can be saved.
const optionalHttpsUrl = z
  .string()
  .trim()
  .max(300, "Link is too long.")
  .refine((value) => value === "" || /^https:\/\/[^\s]+\.[^\s]+$/i.test(value), {
    message: "Links must start with https://",
  });

// Search Console shows the code inside a <meta> tag; accept either the bare
// code or the whole tag and keep just the code.
const gscCode = z
  .string()
  .trim()
  .transform((value) => value.match(/content=["']([^"']+)["']/i)?.[1] ?? value)
  .refine((value) => value === "" || /^[A-Za-z0-9_-]{20,100}$/.test(value), {
    message: "Search Console code looks wrong. Paste just the code, or the whole <meta> tag.",
  });

export const siteSettingsSchema = z.object({
  gaMeasurementId: z
    .string()
    .trim()
    .refine((value) => value === "" || /^G-[A-Z0-9]{4,20}$/i.test(value), {
      message: "Google Analytics ID must look like G-XXXXXXXXXX.",
    }),
  gscVerification: gscCode,
  ownerName: z.string().trim().min(2, "Please enter your name.").max(100, "Name is too long."),
  ownerTitle: z.string().trim().max(100, "Title is too long."),
  notificationEmail: z
    .string()
    .trim()
    .max(254)
    .email("Please enter a valid notification email address."),
  email: z.string().trim().max(254).email("Please enter a valid email address."),
  phone: z.string().trim().max(40, "Phone number is too long."),
  whatsappNumber: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s+()-]/g, ""))
    .refine((value) => value === "" || /^\d{8,15}$/.test(value), {
      message: "WhatsApp number must be 8–15 digits including country code, e.g. 923001234567.",
    }),
  address: z.string().trim().max(200, "Address is too long."),
  linkedin: optionalHttpsUrl,
  twitter: optionalHttpsUrl,
  instagram: optionalHttpsUrl,
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
