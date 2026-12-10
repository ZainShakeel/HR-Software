import { Award, GraduationCap, ShieldAlert, Timer } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { getTeamIds, isAdmin } from "@/lib/permissions";
import { addDays, today } from "@/lib/dates";
import { Button, buttonClass, FilterBar, Input, PageHeader, Section, Select, StatCard } from "@/components/ui";
import { AddTraining, TrainingTable } from "@/components/training/TrainingParts";
import Link from "next/link";

export const metadata = { title: "Training" };
const PAGE = 25;

/** Training and certifications: everyone sees their own; managers also their team; admins the whole company. */
export default async function TrainingPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await requireSession();
  const sp = await searchParams;
  const admin = isAdmin(s);
  const now = today(s.company.timezone);
  const team = admin ? [] : await getTeamIds(s);
  const scopeIds = admin ? null : [...team, ...(s.employeeId ? [s.employeeId] : [])];
  const q = (sp.q ?? "").trim();
  const kind = sp.kind === "TRAINING" || sp.kind === "CERTIFICATION" ? sp.kind : "";
  const status = ["expiring", "expired", "valid"].includes(sp.status ?? "") ? sp.status! : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const soon = addDays(now, 60);

  const base: Prisma.TrainingRecordWhereInput = { companyId: s.companyId, ...(scopeIds ? { employeeId: { in: scopeIds } } : {}) };
  const where: Prisma.TrainingRecordWhereInput = {
    ...base,
    ...(kind ? { kind } : {}),
    ...(status === "expired" ? { expiresOn: { lt: now } } : status === "expiring" ? { expiresOn: { gte: now, lte: soon } } : status === "valid" ? { OR: [{ expiresOn: null }, { expiresOn: { gt: soon } }] } : {}),
    ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { provider: { contains: q, mode: "insensitive" } }, { employee: { OR: [{ firstName: { contains: q, mode: "insensitive" } }, { lastName: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }] } }] } : {}),
  };
  const yearStart = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  const [total, rows, certs, expiring, expired, hours, people] = await Promise.all([
    db.trainingRecord.count({ where }),
    db.trainingRecord.findMany({ where, orderBy: [{ completedOn: "desc" }, { createdAt: "desc" }], skip: (page - 1) * PAGE, take: PAGE, include: { employee: { select: { id: true, firstName: true, lastName: true, code: true } } } }),
    db.trainingRecord.count({ where: { ...base, kind: "CERTIFICATION" } }),
    db.trainingRecord.count({ where: { ...base, expiresOn: { gte: now, lte: soon } } }),
    db.trainingRecord.count({ where: { ...base, expiresOn: { lt: now } } }),
    db.trainingRecord.aggregate({ where: { ...base, completedOn: { gte: yearStart } }, _sum: { hours: true } }),
    admin ? db.employee.findMany({ where: { companyId: s.companyId, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] } }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }], select: { id: true, firstName: true, lastName: true, code: true } }) : [],
  ]);
  const pages = Math.ceil(total / PAGE);
  const href = (n: number) => { const p = new URLSearchParams({ page: String(n) }); if (q) p.set("q", q); if (kind) p.set("kind", kind); if (status) p.set("status", status); return `/training?${p}`; };

  return (
    <>
      <PageHeader title="Training" description={admin ? "Courses and certifications across the company, with reminders before a certificate expires" : team.length ? "Your own and your team's courses and certifications" : "Your courses and certifications"}
        actions={s.employeeId || admin ? <AddTraining today={now} employees={admin ? people.map((p) => ({ id: p.id, name: `${p.firstName} ${p.lastName} (${p.code})` })) : undefined} /> : undefined} />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Certifications" value={certs} hint="On record" icon={<Award />} />
        <StatCard label="Expiring in 60 days" value={expiring} hint={expiring ? "Needs renewal" : "Nothing due"} icon={<Timer />} tone={expiring ? "amber" : "green"} />
        <StatCard label="Expired" value={expired} hint={expired ? "Renew or remove" : "All current"} icon={<ShieldAlert />} tone={expired ? "red" : "green"} />
        <StatCard label={`Training hours, ${now.getUTCFullYear()}`} value={Math.round((hours._sum.hours ?? 0) * 10) / 10} hint="Completed this year" icon={<GraduationCap />} />
      </div>
      <FilterBar action="/training">
        <Input name="q" defaultValue={q} placeholder={admin || team.length ? "Search title, provider or employee" : "Search title or provider"} className="w-64 max-w-full" />
        <Select name="kind" defaultValue={kind} aria-label="Type"><option value="">All types</option><option value="TRAINING">Training</option><option value="CERTIFICATION">Certification</option></Select>
        <Select name="status" defaultValue={status} aria-label="Status"><option value="">Any status</option><option value="expiring">Expiring in 60 days</option><option value="expired">Expired</option><option value="valid">Valid</option></Select>
        <Button type="submit" variant="outline">Filter</Button>
        {(q || kind || status) && <Link href="/training" className={buttonClass("ghost")}>Clear</Link>}
      </FilterBar>
      <Section padded={false}>
        <TrainingTable rows={rows} now={now} showEmployee={!!scopeIds ? team.length > 0 : true} canDelete={(r) => admin || r.employeeId === s.employeeId} />
        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm text-muted">
            <span>Page {page} of {pages} · {total} records</span>
            <span className="flex gap-2">{page > 1 && <Link href={href(page - 1)} className={buttonClass("outline", "sm")}>Previous</Link>}{page < pages && <Link href={href(page + 1)} className={buttonClass("outline", "sm")}>Next</Link>}</span>
          </div>
        )}
      </Section>
    </>
  );
}
