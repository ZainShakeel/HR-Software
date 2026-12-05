import { requirePlatform } from "@/lib/session";
import { userAvatarUrl } from "@/lib/avatar";
import { Avatar, Badge, Field, Input, PageHeader, Section } from "@/components/ui";
import { ActionButton, ActionForm } from "@/components/ui/client";
import { PLATFORM_SECTIONS } from "@/lib/platform-access";
import { removeMyPicture, uploadMyPicture } from "@/app/account-actions";
import { changeOwnName, changeOwnPassword } from "../actions";
import { db } from "@/lib/db";
import { TwoStep } from "@/components/account/TwoStep";

export const metadata = { title: "My account" };

export default async function PlatformAccountPage() {
  const s = await requirePlatform();
  const picture = await userAvatarUrl(s.userId);
  const two = await db.user.findUnique({ where: { id: s.userId }, select: { totpEnabled: true, totpRecovery: true } });
  return (
    <div className="max-w-3xl">
      <PageHeader title="My account" description={s.email} />
      <div className="grid gap-6 md:grid-cols-2">
        <Section title="Profile" description="Your picture and name in the console.">
          <div className="mb-4 flex items-center gap-4">
            <Avatar name={s.name} src={picture} size={72} />
            <div>
              <div className="font-semibold text-ink">{s.name}</div>
              <Badge tone={s.owner ? "brand" : "purple"} className="mt-1">{s.owner ? "Super admin" : "Admin"}</Badge>
            </div>
          </div>
          <ActionForm action={uploadMyPicture} submitLabel="Upload picture"
            footer={picture ? <ActionButton action={removeMyPicture} variant="ghost" size="md" confirm="Remove your picture?">Remove</ActionButton> : undefined}>
            <Field label="Image" required hint="PNG, JPG or WebP, up to 5 MB"><Input type="file" name="file" accept="image/png,image/jpeg,image/webp" required /></Field>
          </ActionForm>
          <div className="mt-6 border-t border-line pt-5">
            <ActionForm action={changeOwnName} submitLabel="Save name" resetOnSuccess={false}>
              <Field label="Your name" required hint="Shown in the greeting and at the top of the console"><Input name="name" defaultValue={s.name} required maxLength={120} /></Field>
            </ActionForm>
          </div>
          {!s.owner && <p className="mt-4 text-[13px] text-muted">Your access: {PLATFORM_SECTIONS.filter((x) => s.sections.includes(x.key)).map((x) => x.label).join(", ") || "Dashboard only"}.</p>}
        </Section>
        <Section title="Change your password">
          <ActionForm action={changeOwnPassword} submitLabel="Update password">
            <Field label="Current password" required><Input name="current" type="password" autoComplete="current-password" required /></Field>
            <Field label="New password" required hint="At least 8 characters"><Input name="password" type="password" autoComplete="new-password" minLength={8} required /></Field>
            <Field label="Confirm new password" required><Input name="confirm" type="password" autoComplete="new-password" minLength={8} required /></Field>
          </ActionForm>
        </Section>
        <Section title="Two-step verification" description="Strongly recommended for the console: this account can reach every company." className="md:col-span-2">
          <TwoStep enabled={!!two?.totpEnabled} codesLeft={two?.totpRecovery.length ?? 0} />
        </Section>
      </div>
    </div>
  );
}
