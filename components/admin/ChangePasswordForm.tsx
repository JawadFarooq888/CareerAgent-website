"use client";

import { useActionState, useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import { TextField } from "@/components/ui/FormField";
import { changePassword } from "@/lib/actions/account";

export function ChangePasswordForm() {
  const [state, formAction, isPending] = useActionState(changePassword, null);
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the fields after a successful change.
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="max-w-md space-y-5 rounded-2xl border border-black/5 bg-white p-6">
      <h2 className="text-base font-semibold text-ink-950">Change password</h2>
      <TextField label="Current password" name="currentPassword" type="password" required />
      <TextField label="New password (at least 12 characters)" name="newPassword" type="password" required />
      <TextField label="Confirm new password" name="confirmPassword" type="password" required />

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
        {isPending ? "Saving..." : "Change Password"}
      </button>
    </form>
  );
}
