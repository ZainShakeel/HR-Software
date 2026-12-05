import Link from "next/link";
import { Banknote, CalendarDays, Clock, Home, Inbox, Receipt } from "lucide-react";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { getTeamIds, isAdmin } from "@/lib/permissions";
import { fmtDate, fmtDateTime, today, ymd } from "@/lib/dates";
import { fullName, money } from "@/lib/format";
import { Badge, Button, EmptyState, Field, LinkButton, PageHeader, Person, Section, StatusBadge, Tabs, Textarea } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { cancelRequest, decideRequest } from "./actions";
import { NewRequest } from "./NewRequest";
import { decidableWhere } from "@/lib/requests";

export const metadata = { title: "Requests" };
const PAGE = 25;
const STATUS_LABEL: Record<string, string> = { PENDING: "Pending", APPROVED: "Approved", REJECTED: "Rejected", CANCELLED: "Cancelled" };

/** Requests set up by the company itself (ID card, salary certificate, equipment ...), with approval. */
export default async function RequestsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await requireSession();
  const sp = await searchParams;
  const admin = isAdmin(s);
  const tz = s.company.timezone, cur = s.company.currency;
  const teamIds = admin ? [] : await getTeamIds(s);
  const manager = !admin && teamIds.length > 0;
  // What this person may decide: admins everything; managers their team's manager-type requests.
  const toDecide = await decidableWhere(s);

  const [types, pendingCount] = await Promise.all([
    db.requestType.findMany({ where: { companyId: s.companyId, isActive: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    admin || manager ? db.staffRequest.count({ where: toDecide }) : 0,
  ]);
  const tabs: { key: string; label: string; count?: number }[] = [];
  if (s.employeeId) tabs.push({ key: "mine", label: "My requests" });
  if (admin || manager) tabs.push({ key: "approve", label: "To approve", count: pendingCount });
  if (admin) tabs.push({ key: "all", label: "All requests" });
  const tab = tabs.find((t) => t.key === sp.tab)?.key ?? tabs[0]?.key ?? "mine";
  const page = Math.max(1, Number(sp.page) || 1);
  const statusFilter = sp.status && STATUS_LABEL[sp.status] ? sp.status : "";

  const where = tab === "mine" ? { companyId: s.companyId, employeeId: s.employeeId ?? "none" }
    : tab === "approve" ? toDecide
    : { companyId: s.companyId, ...(statusFilter ? { status: statusFilter } : {}) };
  const [total, rows] = tabs.length === 0 ? [0, []] : await Promise.all([
    db.staffRequest.count({ where }),
    db.staffRequest.findMany({
      where, orderBy: tab === "approve" ? { createdAt: "asc" } : { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE,
      include: { type: { select: { name: true, approver: true, extraLabel: true } }, employee: { select: { id: true, firstName: true, lastName: true, code: true, designation: { select: { title: true } } } } },
    }),
  ]);
  const pages = Math.ceil(total / PAGE);
  const href = (n: number) => { const q = new URLSearchParams({ tab, page: String(n) }); if (statusFilter) q.set("status", statusFilter); return `/requests?${q}`; };
  const shortcuts = [
    { href: "/leave", label: "Leave", sub: "Annual, sick, casual", icon: <CalendarDays className="h-4 w-4" /> },
    { href: "/attendance?tab=my", label: "Missed check-in or check-out", sub: "Attendance, Missed punch / WFH", icon: <Clock className="h-4 w-4" /> },
    { href: "/attendance?tab=my", label: "Work from home", sub: "Attendance, Missed punch / WFH", icon: <Home className="h-4 w-4" /> },
    { href: "/expenses", label: "Expense claim", sub: "Get money back", icon: <Receipt className="h-4 w-4" /> },
    { href: "/loans", label: "Loan or advance", sub: "Repaid through payroll", icon: <Banknote className="h-4 w-4" /> },
  ];

  return (
    <>
      <PageHeader title="Requests" description={admin ? "What your people ask for, and what is waiting for a decision" : "Ask for what you need and follow the answer"}
        actions={<>
          {admin && <LinkButton href="/settings/requests" variant="outline">Request types</LinkButton>}
          {s.employeeId && types.length > 0 && <NewRequest types={types.map((t) => ({ id: t.id, name: t.name, description: t.description, approver: t.approver, askDates: t.askDates, askAmount: t.askAmount, extraLabel: t.extraLabel }))} currency={cur} today={ymd(today(tz))} preselect={sp.type} />}
        </>} />

      {s.employeeId && (
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {shortcuts.map((x) => (
            <Link key={x.label} href={x.href} className="ui-card flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 hover:border-brand-300">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">{x.icon}</span>
              <span className="min-w-0"><span className="block truncate text-sm font-semibold text-ink">{x.label}</span><span className="block truncate text-xs text-muted">{x.sub}</span></span>
            </Link>
          ))}
        </div>
      )}

      {tabs.length > 1 && <Tabs base="/requests" active={tab} tabs={tabs} />}
      {tab === "all" && (
        <div className="mb-3 flex flex-wrap gap-2">
          {["", "PENDING", "APPROVED", "REJECTED", "CANCELLED"].map((st) => <Link key={st || "any"} href={`/requests?tab=all${st ? `&status=${st}` : ""}`} className={`rounded-full border px-3 py-1 text-[12.5px] font-medium ${statusFilter === st ? "border-brand-500 bg-brand-50 text-brand-800" : "border-line bg-white text-muted hover:text-ink"}`}>{st ? STATUS_LABEL[st] : "All"}</Link>)}
        </div>
      )}

      <Section padded={false}>
        {rows.length === 0 ? (
          <EmptyState icon={<Inbox />}
            title={tab === "approve" ? "Nothing is waiting for you" : types.length === 0 && tab === "mine" ? "No request types yet" : "No requests yet"}
            description={tab === "approve" ? "New requests from your people appear here." : types.length === 0 ? (admin ? "Add the kinds of request your company wants, for example ID card, salary certificate or equipment." : "Your HR team has not set up any request types yet. Leave, work from home, expenses and loans are in the shortcuts above.") : tab === "mine" ? "Press New request to ask for something." : "Requests from your people appear here."}
            action={admin && types.length === 0 ? <LinkButton href="/settings/requests">Set up request types</LinkButton> : undefined} />
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((r) => {
              const mine = r.employeeId === s.employeeId;
              const canDecide = r.status === "PENDING" && !mine && (admin || (teamIds.includes(r.employeeId) && (r.type.approver === "MANAGER" || (r.type.approver === "BOTH" && !r.managerApprovedBy))));
              return (
                <li key={r.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[15px] font-semibold text-ink">{r.type.name}</span>
                      <StatusBadge status={r.status} label={STATUS_LABEL[r.status] ?? r.status} />
                      {tab !== "mine" && <Badge tone="gray">{r.type.approver === "HR" ? "HR decides" : r.type.approver === "BOTH" ? "Manager, then HR" : "Manager decides"}</Badge>}
                      {r.status === "PENDING" && r.type.approver === "BOTH" && <Badge tone={r.managerApprovedBy ? "blue" : "amber"}>{r.managerApprovedBy ? `Manager approved (${r.managerApprovedBy}), waiting for HR` : "Waiting for the manager"}</Badge>}
                    </div>
                    {tab !== "mine" && <div className="mt-2"><Person name={fullName(r.employee)} sub={[r.employee.code, r.employee.designation?.title].filter(Boolean).join(" · ")} href={`/people/${r.employee.id}`} size={28} /></div>}
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink/85">{r.details}</p>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted">
                      {r.startDate && <span>Dates: <span className="text-ink">{fmtDate(r.startDate)}{r.endDate && r.endDate.getTime() !== r.startDate.getTime() ? ` to ${fmtDate(r.endDate)}` : ""}</span></span>}
                      {r.amount != null && <span>Amount: <span className="text-ink">{money(r.amount, cur)}</span></span>}
                      {r.extra && <span>{r.type.extraLabel ?? "Note"}: <span className="text-ink">{r.extra}</span></span>}
                      {r.fileId && <a href={`/api/files/${r.fileId}`} target="_blank" rel="noreferrer" className="font-medium text-brand-700 hover:underline">View attachment</a>}
                      <span>Sent {fmtDateTime(r.createdAt, tz)}</span>
                    </div>
                    {r.status !== "PENDING" && r.status !== "CANCELLED" && <p className="mt-2 text-[13px] text-muted">{STATUS_LABEL[r.status]} by {r.decidedByName ?? "an admin"}{r.decidedAt ? ` on ${fmtDateTime(r.decidedAt, tz)}` : ""}{r.decisionNote ? <>: <span className="text-ink">{r.decisionNote}</span></> : "."}</p>}
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {canDecide && (
                      <>
                        <Modal trigger={<Button size="sm">Approve</Button>} title={`Approve ${r.type.name}`} description={fullName(r.employee)}>
                          <ActionForm action={decideRequest.bind(null, r.id, true)} submitLabel="Approve"><Field label="Note for the employee" hint="Optional, e.g. when it will be ready"><Textarea name="note" rows={2} maxLength={500} /></Field></ActionForm>
                        </Modal>
                        <Modal trigger={<Button size="sm" variant="outline">Reject</Button>} title={`Reject ${r.type.name}`} description={fullName(r.employee)}>
                          <ActionForm action={decideRequest.bind(null, r.id, false)} submitLabel="Reject"><Field label="Reason" required><Textarea name="note" rows={2} required maxLength={500} /></Field></ActionForm>
                        </Modal>
                      </>
                    )}
                    {mine && r.status === "PENDING" && <ActionButton action={cancelRequest.bind(null, r.id)} variant="ghost" confirm="Cancel this request?">Cancel</ActionButton>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm text-muted">
            <span>Page {page} of {pages}</span>
            <span className="flex gap-2">{page > 1 && <LinkButton href={href(page - 1)} variant="outline" size="sm">Previous</LinkButton>}{page < pages && <LinkButton href={href(page + 1)} variant="outline" size="sm">Next</LinkButton>}</span>
          </div>
        )}
      </Section>
    </>
  );
}
