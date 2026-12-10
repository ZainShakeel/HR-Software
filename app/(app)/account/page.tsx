import { requireSession } from "@/lib/session";
import Link from "next/link";
import { Avatar, Field, Input, PageHeader, Section } from "@/components/ui";
import { ActionButton, ActionForm } from "@/components/ui/client";
import { userAvatarUrl } from "@/lib/avatar";
import { removeMyPicture, uploadMyPicture } from "@/app/account-actions";
import { changePassword } from "@/app/(auth)/actions";
import { db } from "@/lib/db";
import { TwoStep } from "@/components/account/TwoStep";
import { CalendarFeed } from "@/components/account/CalendarFeed";
import { Delegation } from "@/components/account/Delegation";

export const metadata = { title: "Account" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ first?: string }> }) {
  const s = await requireSession();
  const { first } = await searchParams;
  const picture = s.employeeId ? null : await userAvatarUrl(s.userId);
  const two = await db.user.findUnique({ where: { id: s.userId }, select: { totpEnabled: true, totpRecovery: true } });
  return (
    <div className="max-w-xl">
      <PageHeader title="My account" description={s.email} />
      {(first || s.mustChangePassword) && <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">You are using a temporary password. Please set your own password now.</div>}
      <Section title="Profile picture" className="mb-6">
        {s.employeeId ? (
          <p className="text-sm text-muted">Your picture is part of your employee profile. Open <Link href="/me" className="font-medium text-brand-700 hover:underline">My profile</Link> and use the camera button on your photo.</p>
        ) : (
          <>
            <div className="mb-4 flex items-center gap-4"><Avatar name={s.name} src={picture} size={64} /><div className="text-sm text-muted">Shown at the top of the workspace.</div></div>
            <ActionForm action={uploadMyPicture} submitLabel="Upload picture"
              footer={picture ? <ActionButton action={removeMyPicture} variant="ghost" size="md" confirm="Remove your picture?">Remove</ActionButton> : undefined}>
              <Field label="Image" required hint="PNG, JPG or WebP, up to 5 MB"><Input type="file" name="file" accept="image/png,image/jpeg,image/webp" required /></Field>
            </ActionForm>
          </>
        )}
      </Section>
      <Section title="Change password">
        <ActionForm action={changePassword} submitLabel="Update password">
          <Field label="Current password"><Input name="current" type="password" autoComplete="current-password" required /></Field>
          <Field label="New password" hint="At least 8 characters"><Input name="password" type="password" autoComplete="new-password" minLength={8} required /></Field>
          <Field label="Confirm new password"><Input name="confirm" type="password" autoComplete="new-password" minLength={8} required /></Field>
        </ActionForm>
      </Section>
      <Section title="Two-step verification" description="Extra protection for your sign-in." className="mt-6">
        <TwoStep enabled={!!two?.totpEnabled} codesLeft={two?.totpRecovery.length ?? 0} />
      </Section>
      <Delegation s={s} />
      {s.employeeId && <CalendarFeed userId={s.userId} />}
    </div>
  );
}
