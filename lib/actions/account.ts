"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validations/account";

export type AccountResult = { ok: boolean; message: string } | null;

export async function changePassword(
  _prevState: AccountResult,
  formData: FormData
): Promise<AccountResult> {
  const session = await requireAdmin();
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword") ?? "",
    newPassword: formData.get("newPassword") ?? "",
    confirmPassword: formData.get("confirmPassword") ?? "",
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const user = session.user?.id
    ? await prisma.adminUser.findUnique({ where: { id: session.user.id } })
    : null;
  if (!user) return { ok: false, message: "Account not found. Please sign in again." };

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!valid) return { ok: false, message: "Current password is incorrect." };

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(parsed.data.newPassword, 12) },
  });
  return { ok: true, message: "Password changed. Use the new password next time you sign in." };
}
