"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { pricingPackageSchema } from "@/lib/validations/pricing";
import type { FormActionResult } from "@/lib/actions/blog";

function parseFormData(formData: FormData) {
  return pricingPackageSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
    billingNote: formData.get("billingNote") ?? "",
    description: formData.get("description") ?? "",
    features: formData.get("features") ?? "",
    highlighted: formData.get("highlighted") === "on",
    ctaText: formData.get("ctaText"),
    order: formData.get("order") ?? "0",
    paddlePriceId: formData.get("paddlePriceId") ?? "",
    published: formData.get("published") === "on",
  });
}

function revalidatePricingPages() {
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
}

export async function createPricingPackage(
  _prevState: FormActionResult,
  formData: FormData
): Promise<FormActionResult> {
  await requireAdmin();
  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await prisma.pricingPackage.create({ data: parsed.data });
  revalidatePricingPages();
  redirect("/admin/pricing");
}

export async function updatePricingPackage(
  id: string,
  _prevState: FormActionResult,
  formData: FormData
): Promise<FormActionResult> {
  await requireAdmin();
  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await prisma.pricingPackage.update({ where: { id }, data: parsed.data });
  revalidatePricingPages();
  redirect("/admin/pricing");
}

export async function deletePricingPackage(id: string) {
  await requireAdmin();
  await prisma.pricingPackage.delete({ where: { id } });
  revalidatePricingPages();
}
