import { Sparkles, Trophy } from "lucide-react";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { isAdmin } from "@/lib/permissions";
import { fileUrl } from "@/lib/files";
import { fmtDate } from "@/lib/dates";
import { fullName } from "@/lib/format";
import { Avatar, Badge, EmptyState, PageHeader, Section } from "@/components/ui";
import { ActionButton } from "@/components/ui/client";
import { GiveKudos } from "@/components/recognition/GiveKudos";
import { deleteKudos } from "./actions";

export const metadata = { title: "Recognition" };

export default async function RecognitionPage() {
  const s = await requireSession();
  const admin = isAdmin(s);
  const monthStart = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));
  const sel = { id: true, firstName: true, lastName: true, avatarFileId: true };
  const [feed, month, people] = await Promise.all([
    db.kudos.findMany({ where: { companyId: s.companyId }, orderBy: { createdAt: "desc" }, take: 40, include: { fromEmployee: { select: sel }, toEmployee: { select: sel } } }),
    db.kudos.groupBy({ by: ["toEmployeeId"], where: { companyId: s.companyId, createdAt: { gte: monthStart } }, _count: { _all: true }, orderBy: { _count: { toEmployeeId: "desc" } }, take: 5 }),
    s.employeeId ? db.employee.findMany({ where: { companyId: s.companyId, id: { not: s.employeeId }, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] } }, orderBy: [{ firstName: "asc" }], select: { id: true, firstName: true, lastName: true } }) : [],
  ]);
  const names = month.length ? await db.employee.findMany({ where: { id: { in: month.map((m) => m.toEmployeeId) } }, select: sel }) : [];
  const nm = new Map(names.map((n) => [n.id, n]));
  return (
    <>
      <PageHeader title="Recognition" description="Say thank you. Appreciation from colleagues, tied to your company values." actions={s.employeeId ? <GiveKudos people={people.map((p) => ({ id: p.id, name: fullName(p) }))} /> : undefined} />
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Section padded={false} title="Recent recognition">
          {feed.length === 0 ? <EmptyState icon={<Sparkles />} title="No recognition yet" description="Be the first to thank a colleague." /> : (
            <ul className="divide-y divide-line">
              {feed.map((k) => (
                <li key={k.id} className="flex gap-3 px-5 py-4">
                  <Avatar name={fullName(k.toEmployee)} src={fileUrl(k.toEmployee.avatarFileId)} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-ink"><span className="font-semibold">{fullName(k.fromEmployee)}</span> recognised <span className="font-semibold">{fullName(k.toEmployee)}</span> <Badge tone="purple">{k.value}</Badge></p>
                    <p className="mt-1 whitespace-pre-line break-words text-sm text-muted">{k.message}</p>
                    <p className="mt-1 text-xs text-muted">{fmtDate(k.createdAt)}</p>
                  </div>
                  {(admin || k.fromEmployeeId === s.employeeId) && <ActionButton action={deleteKudos.bind(null, k.id)} variant="ghost" confirm="Remove this recognition?" className="self-start text-xs text-red-600 hover:bg-red-50">Remove</ActionButton>}
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Most recognised this month">
          {month.length === 0 ? <p className="text-sm text-muted">Nobody yet this month.</p> : (
            <ol className="space-y-3">
              {month.map((m, i) => { const e = nm.get(m.toEmployeeId); return e ? (
                <li key={m.toEmployeeId} className="flex items-center gap-3">
                  <span className="w-5 text-sm font-semibold text-muted">{i + 1}</span>
                  <Avatar name={fullName(e)} src={fileUrl(e.avatarFileId)} size={32} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{fullName(e)}</span>
                  <span className="inline-flex items-center gap-1 text-sm text-muted"><Trophy className="h-3.5 w-3.5" />{m._count._all}</span>
                </li>) : null; })}
            </ol>
          )}
        </Section>
      </div>
    </>
  );
}
