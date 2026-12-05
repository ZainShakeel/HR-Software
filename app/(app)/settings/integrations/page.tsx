import { KeyRound } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/permissions";
import { appUrl } from "@/lib/notify";
import { fmtDateTime, timeAgo } from "@/lib/dates";
import { Badge, EmptyState, PageHeader, Section, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { ActionButton } from "@/components/ui/client";
import { API_SCOPES } from "@/lib/api-keys";
import { createKey, revokeKey } from "./actions";
import { NewKey } from "./NewKey";

export const metadata = { title: "Integrations" };

const ENDPOINTS = [
  { path: "/employees", scope: "Employees", text: "Everyone in the company. Filter with status=ACTIVE. Add /{id} for one person." },
  { path: "/attendance", scope: "Attendance", text: "Daily records. Filter with from, to (YYYY-MM-DD) and employeeId." },
  { path: "/leave-requests", scope: "Leave", text: "Leave requests. Filter with status=APPROVED, from and to." },
  { path: "/departments, /designations, /branches", scope: "Organisation", text: "Lists used to label employees." },
  { path: "POST /attendance/punches", scope: "Send attendance", text: 'Adds check-in and check-out times. Body: { "punches": [{ "employee": "EMP-0009", "time": "2026-12-05 09:02" }] }.' },
];

export default async function IntegrationsPage() {
  const s = await requireAdmin();
  const keys = await db.apiKey.findMany({ where: { companyId: s.companyId }, orderBy: [{ revokedAt: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }] });
  const base = appUrl("/api/v1");
  const tz = s.company.timezone;
  return (
    <>
      <PageHeader title="Integrations" description="API keys let your other software read this company's data: reports, dashboards, your website or a script." />

      <Section title="Create an API key" description="Each key is a secret. Give every tool its own key so you can switch one off without affecting the others." className="mb-6">
        <NewKey action={createKey} scopes={API_SCOPES.map((x) => ({ ...x }))} />
      </Section>

      <Section title="Your keys" padded={false} className="mb-6">
        {keys.length === 0 ? <EmptyState icon={<KeyRound />} title="No API keys yet" description="Create one above to start using the API." /> : (
          <Table>
            <THead><TR><TH>Name</TH><TH>Key</TH><TH>May read</TH><TH>Last used</TH><TH>Created</TH><TH /></TR></THead>
            <TBody>
              {keys.map((k) => (
                <TR key={k.id}>
                  <TD className="font-medium text-ink">{k.name}</TD>
                  <TD><code className="font-mono text-[12.5px] text-muted">{k.prefix}…</code></TD>
                  <TD className="max-w-[260px] text-[13px] text-muted">{API_SCOPES.filter((x) => k.scopes.includes(x.key)).map((x) => x.label).join(", ")}</TD>
                  <TD className="whitespace-nowrap text-muted">{k.lastUsedAt ? timeAgo(k.lastUsedAt) : "Never"}</TD>
                  <TD className="whitespace-nowrap text-muted">{fmtDateTime(k.createdAt, tz)}{k.createdByName && <div className="text-xs">by {k.createdByName}</div>}</TD>
                  <TD className="text-right">{k.revokedAt ? <Badge tone="gray">Revoked</Badge> : <ActionButton action={revokeKey.bind(null, k.id)} variant="ghost" confirm={`Revoke "${k.name}"? Anything using this key stops working immediately.`} className="text-red-600 hover:bg-red-50 hover:text-red-700">Revoke</ActionButton>}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Section>

      <Section title="How to use the API" description="JSON, up to 120 requests a minute per key. Everything is read-only except sending attendance.">
        <p className="text-sm text-muted">Send the key in the <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[12.5px] text-ink">Authorization</code> header of every request:</p>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-noir-900 p-4 font-mono text-[12.5px] leading-relaxed text-white/90">{`curl "${base}/employees?status=ACTIVE&limit=50" \\\n  -H "Authorization: Bearer nx_live_your_key_here"`}</pre>
        <div className="mt-5 overflow-hidden rounded-xl border border-line">
          <Table>
            <THead><TR><TH>Endpoint (GET unless stated)</TH><TH>Permission</TH><TH>What it returns</TH></TR></THead>
            <TBody>
              {ENDPOINTS.map((e) => <TR key={e.path}><TD><code className="font-mono text-[12.5px] text-ink">{e.path}</code></TD><TD className="whitespace-nowrap text-muted">{e.scope}</TD><TD className="text-muted">{e.text}</TD></TR>)}
            </TBody>
          </Table>
        </div>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-muted">
          <li>Base address: <code className="font-mono text-ink">{base}</code></li>
          <li>Lists answer with <code className="font-mono text-ink">{"{ data, page, limit, total }"}</code>. Use <code className="font-mono text-ink">page</code> and <code className="font-mono text-ink">limit</code> (up to 200) to move through them.</li>
          <li>Salaries and payslips are not available through the API.</li>
          <li>A key only ever sees this company. Keep keys out of web pages and mobile apps: use them from a server.</li>
        </ul>
      </Section>
    </>
  );
}
