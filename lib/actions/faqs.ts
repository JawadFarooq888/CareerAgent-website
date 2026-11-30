"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { faqSchema } from "@/lib/validations/site";
import type { FormActionResult } from "@/lib/actions/blog";

function parseFormData(formData: FormData) {
  return faqSchema.safeParse({
    question: formData.get("question") ?? "",
    answer: formData.get("answer") ?? "",
    order: formData.get("order") || "0",
    published: formData.get("published") === "on",
  });
}

// FAQs appear on the FAQs page, the Pricing page and the homepage.
function revalidateFaqPages() {
  revalidatePath("/admin/faqs");
  revalidatePath("/faqs");
  revalidatePath("/pricing");
  revalidatePath("/");
}

export async function createFaq(
  _prevState: FormActionResult,
  formData: FormData
): Promise<FormActionResult> {
  await requireAdmin();
  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await prisma.faq.create({ data: parsed.data });
  revalidateFaqPages();
  redirect("/admin/faqs");
}

export async function updateFaq(
  id: string,
  _prevState: FormActionResult,
  formData: FormData
): Promise<FormActionResult> {
  await requireAdmin();
  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await prisma.faq.update({ where: { id }, data: parsed.data });
  revalidateFaqPages();
  redirect("/admin/faqs");
}

export async function deleteFaq(id: string) {
  await requireAdmin();
  await prisma.faq.delete({ where: { id } });
  revalidateFaqPages();
}
