import Link from "next/link";
import { Download, Inbox, MessagesSquare, PhoneCall, Sparkles } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requirePlatform } from "@/lib/session";
import { fmtDateTime, timeAgo } from "@/lib/dates";
import { Button, buttonClass, EmptyState, FilterBar, Input, PageHeader, Section, StatCard, StatusBadge, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { ActionButton, AutoSubmitSelect } from "@/components/ui/client";
import { Pager } from "@/components/platform/Pager";
import { PAGE_SIZE, pageOf, PLATFORM_TZ } from "@/lib/platform";
import { deleteChatLead, setChatLeadStatus } from "../actions";

export const metadata = { title: "Chat leads" };

interface Turn { role: string; content: string }

export default async function ChatLeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePlatform("leads");
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = ["NEW", "CONTACTED", "CLOSED"].includes(sp.status ?? "") ? sp.status! : "";
  const where: Prisma.ChatLeadWhereInput = {
    ...(status ? { status } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] } : {}),
  };
  const page = pageOf(sp.page);
  const [rows, total, fresh, week, all, contacted] = await Promise.all([
    db.chatLead.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    db.chatLead.count({ where }),
    db.chatLead.count({ where: { status: "NEW" } }),
    db.chatLead.count({ where: { createdAt: { gte: new Date(Date.now() - 7 * 86_400_000) } } }),
    db.chatLead.count(),
    db.chatLead.count({ where: { status: "CONTACTED" } }),
  ]);
  const qs = new URLSearchParams(Object.entries({ q, status }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <PageHeader title="Chat leads" description="Visitors who left their details with the website's AI assistant, with what they asked."
        actions={<a href={`/platform/leads/export${qs ? `?${qs}` : ""}`} download className={buttonClass("outline")}><Download className="h-4 w-4" />Export CSV</a>} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="New, not contacted" value={fresh} hint="Reach out while it is fresh" icon={<Sparkles />} tone="amber" href="/platform/leads?status=NEW" />
        <StatCard label="Last 7 days" value={week} icon={<Inbox />} tone="blue" />
        <StatCard label="Contacted" value={contacted} icon={<PhoneCall />} tone="green" href="/platform/leads?status=CONTACTED" />
        <StatCard label="All chat leads" value={all} icon={<MessagesSquare />} />
      </div>

      <FilterBar>
        <Input name="q" defaultValue={q} placeholder="Search name, e-mail or phone" className="w-72 max-w-full" />
        <AutoSubmitSelect name="status" defaultValue={status} aria-label="Status">
          <option value="">All leads</option>
          <option value="NEW">New</option>
          <option value="CONTACTED">Contacted</option>
          <option value="CLOSED">Closed</option>
        </AutoSubmitSelect>
        <Button type="submit" variant="outline">Apply</Button>
        {qs && <Link href="/platform/leads" className={buttonClass("ghost")}>Clear</Link>}
      </FilterBar>

      <Section padded={false}>
        {rows.length === 0 ? (
          <EmptyState icon={<MessagesSquare />} title={qs ? "No leads match these filters" : "No chat leads yet"} description="When a visitor chats with the assistant on the website and leaves their details, they appear here and you get an e-mail." />
        ) : (
          <Table>
            <THead><TR><TH>Visitor</TH><TH>Contact</TH><TH>Conversation</TH><TH>Received</TH><TH>Status</TH><TH className="text-right">Actions</TH></TR></THead>
            <TBody>
              {rows.map((r) => {
                const turns = (Array.isArray(r.transcript) ? r.transcript : []) as unknown as Turn[];
                const questions = turns.filter((t) => t.role === "user");
                return (
                  <TR key={r.id} className="align-top">
                    <TD><div className="font-medium text-ink">{r.name}</div>{r.page && <div className="text-xs text-muted">from {r.page}</div>}</TD>
                    <TD>
                      <a href={`mailto:${r.email}`} className="block text-brand-700 hover:underline">{r.email}</a>
                      {r.phone && <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="block text-[13px] text-muted hover:text-ink">{r.phone}</a>}
                    </TD>
                    <TD className="max-w-md">
                      <details>
                        <summary className="cursor-pointer text-[13px] text-ink"><span className="font-medium">{questions.length} question{questions.length === 1 ? "" : "s"}</span>{questions[0] && <span className="text-muted"> · {questions[0].content.slice(0, 60)}{questions[0].content.length > 60 ? "…" : ""}</span>}</summary>
                        <div className="mt-2 space-y-2 rounded-lg bg-canvas p-3 text-[13px] leading-relaxed">
                          {turns.map((t, i) => <p key={i} className="whitespace-pre-line"><span className={t.role === "user" ? "font-semibold text-ink" : "font-semibold text-brand-700"}>{t.role === "user" ? "Visitor" : "Assistant"}: </span><span className="text-ink/80">{t.content}</span></p>)}
                        </div>
                      </details>
                    </TD>
                    <TD className="whitespace-nowrap"><div>{timeAgo(r.createdAt)}</div><div className="text-xs text-muted">{fmtDateTime(r.createdAt, PLATFORM_TZ)}</div></TD>
                    <TD><StatusBadge status={r.status} /></TD>
                    <TD>
                      <div className="flex justify-end gap-1">
                        {r.status !== "CONTACTED" && <ActionButton action={setChatLeadStatus.bind(null, r.id, "CONTACTED")} variant="outline" size="sm">Mark contacted</ActionButton>}
                        {r.status !== "CLOSED" && <ActionButton action={setChatLeadStatus.bind(null, r.id, "CLOSED")} variant="ghost" size="sm">Close</ActionButton>}
                        <ActionButton action={deleteChatLead.bind(null, r.id)} confirm={`Delete the lead from ${r.name}? This cannot be undone.`} variant="ghost" size="sm">Delete</ActionButton>
                      </div>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </Section>
      <Pager base="/platform/leads" page={page} total={total} pageSize={PAGE_SIZE} params={{ q, status }} />
    </>
  );
}
