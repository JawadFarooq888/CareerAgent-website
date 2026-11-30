"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { siteSettingsSchema } from "@/lib/validations/site";
import { SETTINGS_KEYS, SETTINGS_PREFIX } from "@/lib/site-data";

export type SettingsResult = { ok: boolean; message: string } | null;

export async function updateSiteSettings(
  _prevState: SettingsResult,
  formData: FormData
): Promise<SettingsResult> {
  await requireAdmin();
  const parsed = siteSettingsSchema.safeParse(
    Object.fromEntries(SETTINGS_KEYS.map((key) => [key, formData.get(key) ?? ""]))
  );
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await prisma.$transaction(
    SETTINGS_KEYS.map((key) =>
      prisma.contentBlock.upsert({
        where: { key: `${SETTINGS_PREFIX}${key}` },
        update: { value: parsed.data[key] },
        create: { key: `${SETTINGS_PREFIX}${key}`, value: parsed.data[key] },
      })
    )
  );

  // Contact details appear in the footer and header of every page.
  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved. The website now shows the new details." };
}
