"use client";

import { useActionState } from "react";
import { TextField, TextAreaField } from "@/components/ui/FormField";
import { iconMap } from "@/components/marketing/icon-map";
import type { FormActionResult } from "@/lib/actions/blog";

type Action = (prevState: FormActionResult, formData: FormData) => Promise<FormActionResult>;

const ICON_LABELS: Record<string, string> = {
  Target: "Target",
  Search: "Search",
  FileText: "Document",
  Mail: "Email",
  Share2: "Share / LinkedIn",
  ClipboardList: "Checklist",
  MessagesSquare: "Conversation",
  Compass: "Compass",
  HandCoins: "Money",
  Map: "Map",
};

export function ServiceForm({
  action,
  initial,
  submitLabel = "Save",
}: {
  action: Action;
  initial?: {
    title: string;
    slug: string;
    summary: string;
    icon: string;
    order: number;
    published: boolean;
  };
  submitLabel?: string;
}) {
  const [state, formAction, isPending] = useActionState(action, null);

  return (
    <form action={formAction} className="max-w-3xl space-y-5 rounded-2xl border border-black/5 bg-white p-6">
      <TextField label="Service Name" name="title" required defaultValue={initial?.title} />
      <TextAreaField label="Short Description" name="summary" required rows={3} defaultValue={initial?.summary} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="icon" className="mb-1.5 block text-sm font-medium text-ink-900">
            Icon
          </label>
          <select
            id="icon"
            name="icon"
            defaultValue={initial?.icon ?? "Target"}
            className="w-full rounded-lg border border-black/10 bg-white px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30"
          >
            {Object.keys(iconMap).map((name) => (
              <option key={name} value={name}>
                {ICON_LABELS[name] ?? name}
              </option>
            ))}
          </select>
        </div>
        <TextField
          label="Sort Order (lower shows first)"
          name="order"
          type="number"
          defaultValue={String(initial?.order ?? 0)}
        />
      </div>

      <div>
        <TextField
          label="Link Name (optional)"
          name="slug"
          defaultValue={initial?.slug ?? ""}
          placeholder="resume-writing"
        />
        <p className="mt-1.5 text-xs text-ink-900/70">
          Used in links like /services#resume-writing. Leave blank to create it from the name.
        </p>
      </div>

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
