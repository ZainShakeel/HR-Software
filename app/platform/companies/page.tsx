import Link from "next/link";
import { Building2, Plus, Download, Pencil, Trash2 } from "lucide-react";
import type { CompanyStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePlatform } from "@/lib/session";
import { dayOf, fmtDate, timeAgo } from "@/lib/dates";
import { Button, buttonClass, EmptyState, Field, FilterBar, FormGrid, Input, LinkButton, PageHeader, Progress, Section, Select, StatusBadge, Table, TBody, TD, TH, THead, Textarea, TR } from "@/components/ui";
import { ActionButton, ActionForm, AutoSubmitSelect, Modal } from "@/components/ui/client";
import { Pager } from "@/components/platform/Pager";
import { COMPANY_STATUSES, HEADCOUNT_STATUSES, PAGE_SIZE, PLATFORM_TZ, pageOf } from "@/lib/platform";
import { humanize } from "@/lib/format";
import { approveCompanyRequest, createCompany, deleteCompany, rejectCompanyRequest } from "../actions";
import { CountryCurrencyFields } from "@/components/auth/CountryCurrencyFields";
import { WorkspaceAddressField } from "@/components/auth/WorkspaceAddressField";

export const metadata = { title: "Companies" };

export default async function CompaniesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s0 = await requirePlatform("companies");
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = COMPANY_STATUSES.includes(sp.status as CompanyStatus) ? (sp.status as CompanyStatus) : undefined;
  const planId = sp.plan || undefined;
  const page = pageOf(sp.page);

  const where: Prisma.CompanyWhereInput = {
    ...(status ? { status } : {}),
    ...(planId === "none" ? { planId: null } : planId ? { planId } : {}),
    ...(q ? { OR: [
      { name: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { users: { some: { role: "OWNER", email: { contains: q, mode: "insensitive" } } } },
    ] } : {}),
  };
  const now = new Date();
  const [total, rows, plans] = await Promise.all([
    db.company.count({ where }),
    db.company.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      select: {
        id: true, name: true, slug: true, status: true, createdAt: true, trialEndsAt: true, email: true, planId: true, phone: true, city: true, country: true, industry: true, size: true,
        plan: { select: { name: true, maxEmployees: true } },
        users: { where: { role: "OWNER" }, orderBy: { createdAt: "asc" }, take: 1, select: { email: true } },
        subscriptions: { where: { status: "ACTIVE", cycle: { not: "TRIAL" }, endDate: { gte: now } }, orderBy: { endDate: "desc" }, take: 1, select: { endDate: true } },
        _count: { select: { employees: { where: { status: { in: HEADCOUNT_STATUSES } } } } },
      },
    }),
    db.plan.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, code: true, name: true, isActive: true } }),
  ]);
  const lastSeen = new Map((await db.user.groupBy({ by: ["companyId"], where: { companyId: { in: rows.map((c) => c.id) } }, _max: { lastLoginAt: true } })).map((g) => [g.companyId, g._max.lastLoginAt]));
  const filtered = Boolean(q || status || planId);
  // Super admins see every pending request; an admin sees their own, with the outcome.
  const requests = await db.companyRequest.findMany({ where: s0.owner ? { status: "PENDING" } : { requestedById: s0.userId }, orderBy: { createdAt: "desc" }, take: s0.owner ? 100 : 15 });

  return (
    <>
      <PageHeader title="Companies" description={`${total} workspace${total === 1 ? "" : "s"}${filtered ? " match your filters" : ""}`}
        actions={<>
          <a href="/platform/companies/export" download className={buttonClass("outline")}><Download className="h-4 w-4" />Export sign-ups (CSV)</a>
          <Modal trigger={<Button><Plus className="h-4 w-4" />{s0.owner ? "New company" : "Request new company"}</Button>} title={s0.owner ? "New company" : "Request a new company"} description={s0.owner ? "Creates the workspace with default policies and an owner account." : "A super admin reviews the request. On approval the workspace is created and the owner is e-mailed a temporary password."} size="lg">
            <ActionForm action={createCompany} submitLabel={s0.owner ? "Create company" : "Send for approval"}>
              <Field label="Company name" required><Input name="name" required maxLength={120} /></Field>
              <FormGrid>
                <Field label="Owner name" required><Input name="ownerName" required maxLength={120} /></Field>
                <Field label="Owner e-mail" required hint="Also the sign-in e-mail"><Input name="ownerEmail" type="email" required /></Field>
                {s0.owner && <Field label="Temporary password" required hint="At least 8 characters; the owner must change it at first sign-in"><Input name="ownerPassword" type="text" minLength={8} required autoComplete="off" /></Field>}
                <Field label="Phone"><Input name="phone" type="tel" /></Field>
                <Field label="Plan">
                  <Select name="planCode" defaultValue={plans.find((p) => p.isActive)?.code ?? ""}>
                    {plans.length === 0 && <option value="">No plans defined yet</option>}
                    {plans.map((p) => <option key={p.id} value={p.code}>{p.name}{p.isActive ? "" : " (inactive)"}</option>)}
                  </Select>
                </Field>
                {s0.owner && <Field label="Status">
                  <Select name="status" defaultValue="TRIAL"><option value="TRIAL">Trial</option><option value="ACTIVE">Active</option></Select>
                </Field>}
                <Field label="Trial days" hint="Length of the free trial"><Input name="trialDays" type="number" min={0} max={365} defaultValue={14} /></Field>
                <WorkspaceAddressField />
                <CountryCurrencyFields />
                <Field label="City"><Input name="city" /></Field>
              </FormGrid>
            </ActionForm>
          </Modal>
        </>} />

      {requests.length > 0 && (
        <Section className="mb-5" padded={false} title={s0.owner ? "Company requests waiting for your approval" : "Your company requests"} description={s0.owner ? "Sent by your admins. Approving creates the workspace and e-mails the owner a temporary password." : "A super admin approves or rejects each one."}>
          <Table>
            <THead><TR><TH>Company</TH><TH>Owner</TH><TH>Plan</TH><TH>{s0.owner ? "Requested by" : "Status"}</TH><TH>Sent</TH><TH /></TR></THead>
            <TBody>
              {requests.map((r) => {
                const p = r.payload as { ownerName?: string; planCode?: string | null; country?: string | null; trialDays?: number };
                return (
                  <TR key={r.id}>
                    <TD><div className="font-medium text-ink">{r.companyName}</div>{p.country && <div className="text-xs text-muted">{p.country}</div>}</TD>
                    <TD><div>{p.ownerName}</div><div className="text-xs text-muted">{r.ownerEmail}</div></TD>
                    <TD className="text-muted">{plans.find((x) => x.code === p.planCode)?.name ?? "Default"}{typeof p.trialDays === "number" && <div className="text-xs">{p.trialDays}-day trial</div>}</TD>
                    <TD>{s0.owner ? r.requestedByName : <><StatusBadge status={r.status} />{r.decisionNote && <div className="mt-1 max-w-[220px] text-xs text-muted">{r.decisionNote}</div>}</>}</TD>
                    <TD className="whitespace-nowrap text-muted">{timeAgo(r.createdAt)}</TD>
                    <TD className="text-right">
                      {s0.owner && (
                        <span className="inline-flex items-center gap-1.5">
                          <ActionButton action={approveCompanyRequest.bind(null, r.id)} variant="secondary" confirm={`Create the company "${r.companyName}" and e-mail ${r.ownerEmail} a temporary password?`}>Approve</ActionButton>
                          <Modal trigger={<Button variant="outline" size="sm">Reject</Button>} title={`Reject "${r.companyName}"`} size="sm">
                            <ActionForm action={rejectCompanyRequest.bind(null, r.id)} submitLabel="Reject request"><Field label="Reason" required hint="The admin who sent it will see this"><Textarea name="note" rows={3} required maxLength={300} /></Field></ActionForm>
                          </Modal>
                        </span>
                      )}
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        </Section>
      )}

      {sp.deleted && <div role="status" className="mb-4 rounded-lg border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm text-brand-900">The company and all of its data were deleted.</div>}

      <FilterBar>
        <Input name="q" defaultValue={q} placeholder="Search name, slug or e-mail" aria-label="Search companies" className="w-full sm:w-64" />
        <AutoSubmitSelect name="status" defaultValue={status ?? ""} aria-label="Status">
          <option value="">All statuses</option>
          {COMPANY_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
        </AutoSubmitSelect>
        <AutoSubmitSelect name="plan" defaultValue={planId ?? ""} aria-label="Plan">
          <option value="">All plans</option>
          {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          <option value="none">No plan</option>
        </AutoSubmitSelect>
        <Button type="submit" variant="outline">Search</Button>
        {filtered && <LinkButton href="/platform/companies" variant="ghost">Clear</LinkButton>}
      </FilterBar>

      <Section padded={false}>
        {rows.length === 0 ? (
          <EmptyState icon={<Building2 />} title={filtered ? "No companies match these filters" : "No companies yet"} description={filtered ? "Try a different search or clear the filters." : "Create the first workspace with New company, or wait for a sign-up."} />
        ) : (
          <>
            <Table>
              <THead><TR><TH>Company</TH><TH>Plan</TH><TH>Status</TH><TH>Employees</TH><TH>Owner</TH><TH>Last sign-in</TH><TH>Created</TH><TH>Trial / paid until</TH><TH /></TR></THead>
              <TBody>
                {rows.map((c) => {
                  const used = c._count.employees;
                  const limit = c.plan?.maxEmployees ?? null;
                  const pct = limit ? (used / limit) * 100 : 0;
                  const paidUntil = c.subscriptions[0]?.endDate ?? null;
                  const until = paidUntil ?? (c.status === "TRIAL" ? c.trialEndsAt : null);
                  const overdue = until ? until < now : false;
                  return (
                    <TR key={c.id}>
                      <TD>
                        <Link href={`/platform/companies/${c.id}`} className="font-medium text-ink hover:text-brand-700">{c.name}</Link>
                        <div className="text-xs text-muted">{c.slug}</div>
                      </TD>
                      <TD className="whitespace-nowrap">{c.plan?.name ?? <span className="text-muted">No plan</span>}</TD>
                      <TD><StatusBadge status={c.status} /></TD>
                      <TD>
                        <div className="w-28">
                          <div className="mb-1 whitespace-nowrap text-[13px] tabular-nums">{used}{limit ? ` / ${limit}` : ""}</div>
                          {limit ? <Progress value={pct} tone={pct > 100 ? "red" : pct >= 85 ? "amber" : "brand"} /> : null}
                        </div>
                      </TD>
                      <TD className="max-w-[220px] truncate">{c.users[0]?.email ?? c.email ?? <span className="text-muted">No owner</span>}</TD>
                      <TD className="whitespace-nowrap text-muted">{lastSeen.get(c.id) ? timeAgo(lastSeen.get(c.id)!) : <span className="text-amber-600">Never</span>}</TD>
                      <TD className="whitespace-nowrap text-muted">{fmtDate(dayOf(c.createdAt, PLATFORM_TZ))}</TD>
                      <TD className="whitespace-nowrap">
                        {until ? (
                          <span className={overdue ? "text-red-600" : undefined}>
                            {fmtDate(dayOf(until, PLATFORM_TZ))}
                            <span className="block text-xs text-muted">{paidUntil ? "Paid period" : overdue ? "Trial ended" : "Trial"}</span>
                          </span>
                        ) : <span className="text-muted">—</span>}
                      </TD>
                      <TD className="text-right">
                        <span className="inline-flex items-center gap-1.5">
                          <LinkButton href={`/platform/companies/${c.id}`} variant="outline" size="sm"><Pencil className="h-3.5 w-3.5" />Edit</LinkButton>
                          <Modal trigger={<Button variant="ghost" size="icon" title="Delete company" aria-label={`Delete ${c.name}`} className="text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>} title={`Delete ${c.name}`} description="Everything in this workspace is removed permanently." size="sm">
                            <ActionForm action={deleteCompany.bind(null, c.id)} submitLabel="Delete permanently" submitVariant="danger">
                              <p className="text-[13px] text-muted">All employees, users, attendance, payroll and files of this company are deleted. This cannot be undone.</p>
                              <Field label={<>Type <b>{c.name}</b> to confirm</>}><Input name="confirm" autoComplete="off" required /></Field>
                            </ActionForm>
                          </Modal>
                        </span>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
            <Pager base="/platform/companies" page={page} pageSize={PAGE_SIZE} total={total} params={sp} />
          </>
        )}
      </Section>
    </>
  );
}
