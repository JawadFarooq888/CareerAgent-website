"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serviceSchema } from "@/lib/validations/site";
import type { FormActionResult } from "@/lib/actions/blog";

function parseFormData(formData: FormData) {
  return serviceSchema.safeParse({
    title: formData.get("title") ?? "",
    slug: formData.get("slug") ?? "",
    summary: formData.get("summary") ?? "",
    icon: formData.get("icon") ?? "",
    order: formData.get("order") || "0",
    published: formData.get("published") === "on",
  });
}

// Services appear on the Services page, the homepage and in the footer of
// every page, so refresh the whole site layout.
function revalidateServicePages() {
  revalidatePath("/admin/services");
  revalidatePath("/", "layout");
}

const duplicateSlug = { ok: false as const, message: "Another service already uses this link name." };

export async function createService(
  _prevState: FormActionResult,
  formData: FormData
): Promise<FormActionResult> {
  await requireAdmin();
  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  try {
    await prisma.service.create({ data: parsed.data });
  } catch {
    return duplicateSlug;
  }
  revalidateServicePages();
  redirect("/admin/services");
}

export async function updateService(
  id: string,
  _prevState: FormActionResult,
  formData: FormData
): Promise<FormActionResult> {
  await requireAdmin();
  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  try {
    await prisma.service.update({ where: { id }, data: parsed.data });
  } catch {
    return duplicateSlug;
  }
  revalidateServicePages();
  redirect("/admin/services");
}

export async function deleteService(id: string) {
  await requireAdmin();
  await prisma.service.delete({ where: { id } });
  revalidateServicePages();
}
