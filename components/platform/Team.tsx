/** The console team: who can sign in to the platform console, with what access. Used by /platform/team and System -> Team. */
import { ShieldCheck, UserPlus } from "lucide-react";
import { db } from "@/lib/db";
import { fmtDateTime } from "@/lib/dates";
import { Badge, Button, Checkbox, EmptyState, Field, FormGrid, Input, Section, Select, StatusBadge, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { PLATFORM_TZ } from "@/lib/platform";
import { ADMIN_SECTIONS, PLATFORM_SECTIONS } from "@/lib/platform-access";
import { addSuperAdmin, changeOwnPassword, resetConsoleTwoStep, setPlatformAccess, setSuperAdminActive } from "@/app/platform/actions";

function AccessFields({ role, sections }: { role?: string; sections?: string[] }) {
  return (
    <>
      <Field label="Access" required hint="A super admin can do everything. An admin opens only the sections ticked below. Revenue, subscriptions, the team and deleting a company stay with super admins, and a company an admin adds waits for a super admin's approval.">
        <Select name="access" defaultValue={role === "ADMIN" ? "ADMIN" : "OWNER"}>
          <option value="OWNER">Super admin: full access</option>
          <option value="ADMIN">Admin: only the sections ticked below</option>
        </Select>
      </Field>
      <fieldset className="rounded-xl border border-line p-3">
        <legend className="px-1 text-[13px] font-medium text-ink">Sections an admin may open</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {ADMIN_SECTIONS.map((x) => <Checkbox key={x.key} name="sections" value={x.key} defaultChecked={sections ? sections.includes(x.key) : ["signups", "leads", "companies"].includes(x.key)} label={`${x.label} (${x.hint.toLowerCase()})`} />)}
        </div>
      </fieldset>
    </>
  );
}

export async function TeamPanel({ meId, owner }: { meId: string; owner: boolean }) {
  const admins = await db.user.findMany({ where: { role: "SUPER_ADMIN" }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, email: true, isActive: true, lastLoginAt: true, createdAt: true, platformRole: true, platformSections: true, totpEnabled: true } });
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Section title="Console team" description="Super admins have full access; admins open only the sections you give them" padded={false} className="xl:col-span-2"
        actions={owner ? (
          <Modal trigger={<Button size="sm"><UserPlus className="h-4 w-4" />Add admin or super admin</Button>} title="Add a console user" description="Choose full access or a limited admin." size="lg">
            <ActionForm action={addSuperAdmin} submitLabel="Add">
              <FormGrid>
                <Field label="Name" required><Input name="name" required maxLength={120} /></Field>
                <Field label="E-mail" required><Input name="email" type="email" required /></Field>
              </FormGrid>
              <Field label="Password" required hint="At least 8 characters. Share it securely; they can change it after signing in."><Input name="password" type="text" minLength={8} required autoComplete="off" /></Field>
              <AccessFields />
            </ActionForm>
          </Modal>
        ) : undefined}>
        {admins.length === 0 ? <EmptyState icon={<ShieldCheck />} title="No console users" /> : (
          <Table>
            <THead><TR><TH>Name</TH><TH>Access</TH><TH>Status</TH><TH>Last sign-in</TH><TH /></TR></THead>
            <TBody>
              {admins.map((a) => (
                <TR key={a.id}>
                  <TD><div className="font-medium text-ink">{a.name}{a.id === meId && <span className="ml-2 text-xs font-normal text-muted">(you)</span>}</div><div className="text-xs text-muted">{a.email}</div></TD>
                  <TD className="max-w-[260px]">{a.platformRole === "ADMIN"
                    ? <><Badge tone="purple">Admin</Badge><div className="mt-1 text-xs text-muted">{PLATFORM_SECTIONS.filter((x) => a.platformSections.includes(x.key)).map((x) => x.label).join(", ") || "Dashboard only"}</div></>
                    : <Badge tone="brand">Super admin</Badge>}</TD>
                  <TD>{a.isActive ? <StatusBadge status="ACTIVE" /> : <Badge tone="gray">Deactivated</Badge>}{a.totpEnabled && <div className="mt-1 text-xs text-emerald-600">Two-step on</div>}</TD>
                  <TD className="whitespace-nowrap text-muted">{a.lastLoginAt ? fmtDateTime(a.lastLoginAt, PLATFORM_TZ) : "Never"}</TD>
                  <TD className="text-right">
                    {owner && a.id !== meId && (
                      <span className="inline-flex items-center gap-1.5">
                        <Modal trigger={<Button variant="outline" size="sm">Access</Button>} title={`Access for ${a.name}`} size="lg">
                          <ActionForm action={setPlatformAccess.bind(null, a.id)} submitLabel="Save access" resetOnSuccess={false}><AccessFields role={a.platformRole} sections={a.platformSections} /></ActionForm>
                        </Modal>
                        {a.totpEnabled && <ActionButton variant="outline" action={resetConsoleTwoStep.bind(null, a.id)} confirm={`Switch off two-step verification for ${a.name}? Do this only when they have lost their phone.`}>Two-step off</ActionButton>}
                        {a.isActive
                          ? <ActionButton variant="ghost" action={setSuperAdminActive.bind(null, a.id, false)} confirm={`Deactivate ${a.name}? They will no longer be able to sign in.`}>Deactivate</ActionButton>
                          : <ActionButton action={setSuperAdminActive.bind(null, a.id, true)}>Re-activate</ActionButton>}
                      </span>
                    )}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Section>

      <Section title="Change your password">
        <ActionForm action={changeOwnPassword} submitLabel="Update password">
          <Field label="Current password" required><Input name="current" type="password" autoComplete="current-password" required /></Field>
          <Field label="New password" required hint="At least 8 characters"><Input name="password" type="password" autoComplete="new-password" minLength={8} required /></Field>
          <Field label="Confirm new password" required><Input name="confirm" type="password" autoComplete="new-password" minLength={8} required /></Field>
        </ActionForm>
      </Section>
    </div>
  );
}
