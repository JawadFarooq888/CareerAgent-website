"use client";

import { useActionState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import type { ContentSection } from "@/lib/page-content-registry";
import type { PageContentResult } from "@/lib/actions/page-content";

const inputClasses =
  "w-full rounded-lg border border-black/10 bg-white px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30";

type SaveAction = (prev: PageContentResult, formData: FormData) => Promise<PageContentResult>;

export function PageContentForm({
  section,
  values,
  action,
  resetAction,
}: {
  section: ContentSection;
  values: Record<string, string>;
  action: SaveAction;
  resetAction: () => Promise<void>;
}) {
  const [state, formAction, isPending] = useActionState(action, null);

  return (
    <div className="max-w-3xl space-y-6">
      <form action={formAction} className="space-y-5 rounded-2xl border border-black/5 bg-white p-6">
        {section.fields.map((field) => {
          const value = values[field.key] ?? field.default;
          const edited = value !== field.default;
          const label = (
            <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink-900">
              {field.label}
              {edited && (
                <span className="rounded-full bg-brand-500/10 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                  Edited
                </span>
              )}
            </span>
          );

          return (
            <div key={field.key}>
              {field.type === "markdown" ? (
                <MarkdownEditor name={field.key} label={field.label} defaultValue={value} rows={16} />
              ) : (
                <label className="block">
                  {label}
                  {field.type === "text" ? (
                    <input name={field.key} defaultValue={value} className={inputClasses} />
                  ) : (
                    <textarea
                      name={field.key}
                      defaultValue={value}
                      rows={field.type === "lines" ? Math.max(3, value.split("\n").length + 1) : 3}
                      className={`${inputClasses} resize-y`}
                    />
                  )}
                </label>
              )}
              {field.help && <p className="mt-1.5 text-xs text-ink-900/70">{field.help}</p>}
            </div>
          );
        })}

        <p className="rounded-lg bg-mist-50 p-3 text-xs text-ink-900/70">
          You can use these placeholders and they fill in automatically: {"{ownerName}"},{" "}
          {"{ownerTitle}"}, {"{email}"}, {"{siteName}"}, {"{refundDays}"}, {"{legalEntity}"}.
        </p>

        {state && (
          <p
            role="status"
            className={state.ok ? "flex items-center gap-2 text-sm font-medium text-green-700" : "text-sm text-red-600"}
          >
            {state.ok && <CheckCircle2 size={16} />}
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {isPending ? "Saving..." : "Save Changes"}
        </button>
      </form>

      <form
        action={resetAction}
        onSubmit={(e) => {
          if (!confirm("Put every field in this section back to the original text?")) e.preventDefault();
        }}
      >
        <button
          type="submit"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-900/70 hover:text-red-600"
        >
          <RotateCcw size={14} /> Reset this section to the original text
        </button>
      </form>
    </div>
  );
}
