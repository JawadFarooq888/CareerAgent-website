"use client";

import { useRef, useState } from "react";
import { Bold, Heading2, ImagePlus, Italic, Link2, List, ListOrdered, Quote } from "lucide-react";
import { Markdown } from "@/components/marketing/Markdown";
import { uploadImage } from "@/components/admin/upload-image";
import { cn } from "@/lib/utils";

type Edit = { before: string; after?: string; placeholder: string; linePrefix?: boolean };

const TOOLS: { label: string; icon: typeof Bold; edit: Edit }[] = [
  { label: "Heading", icon: Heading2, edit: { before: "## ", placeholder: "Heading", linePrefix: true } },
  { label: "Bold", icon: Bold, edit: { before: "**", after: "**", placeholder: "bold text" } },
  { label: "Italic", icon: Italic, edit: { before: "_", after: "_", placeholder: "italic text" } },
  { label: "Bulleted list", icon: List, edit: { before: "- ", placeholder: "List item", linePrefix: true } },
  { label: "Numbered list", icon: ListOrdered, edit: { before: "1. ", placeholder: "List item", linePrefix: true } },
  { label: "Quote", icon: Quote, edit: { before: "> ", placeholder: "Quote", linePrefix: true } },
  { label: "Link", icon: Link2, edit: { before: "[", after: "](https://)", placeholder: "link text" } },
];

export function MarkdownEditor({
  name,
  defaultValue = "",
  required,
  label = "Content",
  rows = 18,
}: {
  name: string;
  defaultValue?: string;
  required?: boolean;
  label?: string;
  rows?: number;
}) {
  const [value, setValue] = useState(defaultValue);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Wrap the selection (or a placeholder) with markdown and keep it selected.
  function apply({ before, after = "", placeholder, linePrefix }: Edit) {
    const el = textareaRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end } = el;
    const selected = value.slice(start, end) || placeholder;
    const needsNewline = linePrefix && start > 0 && value[start - 1] !== "\n";
    const prefix = (needsNewline ? "\n" : "") + before;
    const next = value.slice(0, start) + prefix + selected + after + value.slice(end);
    setValue(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    });
  }

  async function onPickImage(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadImage(file);
      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[[\]]/g, "");
      apply({ before: "\n\n![", after: `](${url})\n\n`, placeholder: alt || "image" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={name} className="text-sm font-medium text-ink-900">
          {label} {required && <span className="text-brand-600">*</span>}
        </label>
        <div role="tablist" className="flex rounded-full bg-mist-100 p-0.5 text-xs font-semibold">
          {(["write", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-full px-3 py-1 capitalize",
                tab === t ? "bg-white text-ink-950 shadow-sm" : "text-ink-900/70"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-black/10 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/30">
        {tab === "write" && (
          <div className="flex flex-wrap gap-1 border-b border-black/5 bg-mist-50 p-1.5">
            {TOOLS.map(({ label, icon: Icon, edit }) => (
              <button
                key={label}
                type="button"
                title={label}
                aria-label={label}
                onClick={() => apply(edit)}
                className="rounded-md p-2 text-ink-900/70 hover:bg-white hover:text-ink-950"
              >
                <Icon size={16} />
              </button>
            ))}
            <button
              type="button"
              title="Insert image"
              aria-label="Insert image"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 rounded-md p-2 text-xs font-medium text-ink-900/70 hover:bg-white hover:text-ink-950 disabled:opacity-50"
            >
              <ImagePlus size={16} /> {uploading ? "Uploading..." : "Image"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => onPickImage(e.target.files?.[0])}
            />
          </div>
        )}

        {/* The textarea stays mounted in Preview so its value is still submitted. */}
        <textarea
          ref={textareaRef}
          id={name}
          name={name}
          required={required}
          rows={rows}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={cn(
            "block w-full resize-y bg-white px-4 py-3 font-mono text-sm text-ink-900 outline-none",
            tab === "preview" && "hidden"
          )}
        />
        {tab === "preview" && (
          <div className="prose prose-neutral min-h-[24rem] max-w-none bg-white px-5 py-4 prose-headings:text-ink-950 prose-a:text-brand-600">
            {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-ink-900/70">Nothing to preview yet.</p>}
          </div>
        )}
      </div>

      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
      <p className="mt-1.5 text-xs text-ink-900/70">
        Use the buttons to format text. Leave an empty line between paragraphs. Click Preview to see
        how it will look.
      </p>
    </div>
  );
}
