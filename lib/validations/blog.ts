import { z } from "zod";
import { isSafeImageUrl } from "@/lib/uploads";

export const blogPostSchema = z.object({
  title: z.string().min(3, "Title is required."),
  slug: z
    .string()
    .min(3, "Slug is required.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase, hyphen-separated."),
  excerpt: z.string().min(10, "Excerpt is required."),
  content: z.string().min(20, "Content is required."),
  // An uploaded image (/uploads/...) or an https link; blank for none.
  coverImage: z
    .string()
    .trim()
    .refine((value) => value === "" || isSafeImageUrl(value), {
      message: "Cover image must be an uploaded image or an https:// link.",
    })
    .optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  category: z
    .string()
    .trim()
    .max(60, "Category is too long.")
    .optional()
    .transform((value) => value || "Career Advice"),
  published: z.boolean(),
});

export type BlogPostInput = z.infer<typeof blogPostSchema>;
