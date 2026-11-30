"use client";

import { useActionState } from "react";
import { TextField, TextAreaField } from "@/components/ui/FormField";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type { FormActionResult } from "@/lib/actions/blog";

type Action = (prevState: FormActionResult, formData: FormData) => Promise<FormActionResult>;

const BLOG_CATEGORIES = [
  "Resume Tips",
  "Job Search Strategies",
  "LinkedIn Tips",
  "Interview Preparation",
  "Salary Negotiation",
  "Remote Jobs",
  "Reverse Recruiting",
  "Career Advice",
];

export function BlogForm({
  action,
  initial,
  submitLabel = "Save Post",
}: {
  action: Action;
  initial?: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    category: string;
    coverImage: string | null;
    seoTitle: string | null;
    seoDescription: string | null;
    published: boolean;
  };
  submitLabel?: string;
}) {
  const [state, formAction, isPending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-5 rounded-2xl border border-black/5 bg-white p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Title" name="title" required defaultValue={initial?.title} />
        <TextField label="Slug" name="slug" required defaultValue={initial?.slug} placeholder="my-post-title" />
      </div>
      <div>
        <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-ink-900">
          Category
        </label>
        <input
          id="category"
          name="category"
          list="blog-categories"
          defaultValue={initial?.category ?? ""}
          placeholder="Career Advice"
          className="w-full rounded-lg border border-black/10 bg-white px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30"
        />
        <datalist id="blog-categories">
          {BLOG_CATEGORIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>
      <TextAreaField label="Excerpt (short summary shown on cards)" name="excerpt" required rows={2} defaultValue={initial?.excerpt} />
      <MarkdownEditor name="content" required defaultValue={initial?.content} />
      <ImageUploadField
        name="coverImage"
        label="Cover Image (optional, shown on the blog card and at the top of the post)"
        defaultValue={initial?.coverImage ?? ""}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="SEO Title (optional)" name="seoTitle" defaultValue={initial?.seoTitle ?? ""} />
        <TextField label="SEO Description (optional)" name="seoDescription" defaultValue={initial?.seoDescription ?? ""} />
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-ink-900">
        <input
          type="checkbox"
          name="published"
          defaultChecked={initial?.published ?? false}
          className="h-4 w-4 rounded border-black/20"
        />
        Published
      </label>

      {state && !state.ok && <p className="text-sm text-red-600">{state.message}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
      >
        {isPending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
