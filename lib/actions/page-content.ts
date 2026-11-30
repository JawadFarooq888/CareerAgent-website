"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { CONTENT_PREFIX, MAX_LENGTH, contentSections } from "@/lib/page-content-registry";

export type PageContentResult = { ok: boolean; message: string } | null;

function normalise(value: string, type: string): string {
  const unixNewlines = value.replace(/\r\n/g, "\n");
  return type === "text" ? unixNewlines.replace(/\s*\n\s*/g, " ").trim() : unixNewlines.trim();
}

// Saves one section of page text. Only the fields that belong to that section
// are read, and a value equal to the original text is not stored, so future
// changes to the defaults still apply.
export async function savePageContent(
  sectionId: string,
  _prevState: PageContentResult,
  formData: FormData
): Promise<PageContentResult> {
  await requireAdmin();
  const section = contentSections.find((s) => s.id === sectionId);
  if (!section) return { ok: false, message: "Unknown section." };

  const ops = [];
  for (const field of section.fields) {
    const raw = formData.get(field.key);
    if (typeof raw !== "string") continue;
    const value = normalise(raw, field.type);
    if (value.length > MAX_LENGTH[field.type]) {
      return { ok: false, message: `"${field.label}" is too long.` };
    }

    const key = `${CONTENT_PREFIX}${field.key}`;
    ops.push(
      value === normalise(field.default, field.type)
        ? prisma.contentBlock.deleteMany({ where: { key } })
        : prisma.contentBlock.upsert({ where: { key }, update: { value }, create: { key, value } })
    );
  }

  await prisma.$transaction(ops);
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved. The website now shows the new text." };
}

export async function resetPageContent(sectionId: string) {
  await requireAdmin();
  const section = contentSections.find((s) => s.id === sectionId);
  if (!section) return;

  await prisma.contentBlock.deleteMany({
    where: { key: { in: section.fields.map((f) => `${CONTENT_PREFIX}${f.key}`) } },
  });
  revalidatePath("/", "layout");
}
