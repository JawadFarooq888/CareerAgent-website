import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";
import { auth } from "@/lib/auth";

export default async function AdminAccountPage() {
  const session = await auth();

  return (
    <>
      <AdminPageHeader
        title="Account"
        description={session?.user?.email ? `Signed in as ${session.user.email}` : undefined}
      />
      <ChangePasswordForm />
      <p className="mt-6 max-w-md text-xs text-ink-900/70">
        Tip: use a long password you don&apos;t use anywhere else. A password manager makes this
        easy.
      </p>
    </>
  );
}
