"use client";

import { useActionState } from "react";
import { TextField, TextAreaField } from "@/components/ui/FormField";
import type { FormActionResult } from "@/lib/actions/blog";

type Action = (prevState: FormActionResult, formData: FormData) => Promise<FormActionResult>;

export function FaqForm({
  action,
  initial,
  submitLabel = "Save",
}: {
  action: Action;
  initial?: { question: string; answer: string; order: number; published: boolean };
  submitLabel?: string;
}) {
  const [state, formAction, isPending] = useActionState(action, null);

  return (
    <form action={formAction} className="max-w-3xl space-y-5 rounded-2xl border border-black/5 bg-white p-6">
      <TextField label="Question" name="question" required defaultValue={initial?.question} />
      <TextAreaField label="Answer" name="answer" required rows={6} defaultValue={initial?.answer} />
      <TextField
        label="Sort Order (lower shows first)"
        name="order"
        type="number"
        defaultValue={String(initial?.order ?? 0)}
      />
      <p className="-mt-3 text-xs text-ink-900/70">
        The first 4 FAQs also appear on the homepage, and the first 3 on the Pricing page.
      </p>

      <label className="flex items-center gap-2 text-sm font-medium text-ink-900">
        <input
          type="checkbox"
          name="published"
          defaultChecked={initial?.published ?? true}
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
