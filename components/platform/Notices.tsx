import { Megaphone, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/dates";
import { Badge, Button, EmptyState, Field, Input, Section, Select, Textarea } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { addNotice, deleteNotice, setNoticeActive } from "@/app/platform/notice-actions";

export async function NoticesPanel() {
  const rows = await db.platformNotice.findMany({ orderBy: { createdAt: "desc" }, take: 30 });
  return (
    <Section title="Notices to all companies" description="Shown as a banner at the top of every company's pages (up to three at a time). Use it for maintenance and new features." actions={
      <Modal trigger={<Button size="sm"><Plus className="h-4 w-4" />New notice</Button>} title="New notice">
        <ActionForm action={addNotice} submitLabel="Publish">
          <Field label="Title" required><Input name="title" required maxLength={100} /></Field>
          <Field label="Message" required><Textarea name="body" rows={3} required maxLength={400} /></Field>
          <Field label="Style"><Select name="tone" defaultValue="INFO"><option value="INFO">Information</option><option value="WARNING">Warning (maintenance)</option></Select></Field>
        </ActionForm>
      </Modal>}>
      {rows.length === 0 ? <EmptyState icon={<Megaphone />} title="No notices yet" description="Publish one to reach every company at once." /> : (
        <ul className="divide-y divide-line">
          {rows.map((n) => (
            <li key={n.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
              <div className="min-w-0"><div className="flex items-center gap-2"><span className="font-medium text-ink">{n.title}</span><Badge tone={n.isActive ? "green" : "gray"}>{n.isActive ? "Live" : "Off"}</Badge>{n.tone === "WARNING" && <Badge tone="amber">Warning</Badge>}</div><p className="mt-0.5 text-sm text-muted">{n.body}</p><p className="mt-0.5 text-xs text-muted">{fmtDate(n.createdAt)}</p></div>
              <div className="flex gap-2"><ActionButton action={setNoticeActive.bind(null, n.id, !n.isActive)} variant="outline">{n.isActive ? "Switch off" : "Switch on"}</ActionButton><ActionButton action={deleteNotice.bind(null, n.id)} variant="ghost" confirm="Delete this notice?" className="text-red-600 hover:bg-red-50">Delete</ActionButton></div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
