import { Webhook } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/permissions";
import { timeAgo } from "@/lib/dates";
import { WEBHOOK_EVENTS } from "@/lib/webhooks";
import { Badge, EmptyState, PageHeader, Section, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { ActionButton } from "@/components/ui/client";
import { addWebhook, deleteWebhook, setWebhookActive, testWebhook } from "./actions";
import { NewWebhook } from "./NewWebhook";

export const metadata = { title: "Webhooks" };

export default async function WebhooksPage() {
  const s = await requireAdmin();
  const hooks = await db.webhook.findMany({ where: { companyId: s.companyId }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHeader title="Webhooks" description="NexHR calls your own server the moment something happens, so your other software stays in step without polling." />
      <Section title="Add a webhook" className="mb-6"><NewWebhook action={addWebhook} events={WEBHOOK_EVENTS.map((e) => ({ key: e.key, label: e.label }))} /></Section>
      <Section title="Your webhooks" padded={false} className="mb-6">
        {hooks.length === 0 ? <EmptyState icon={<Webhook />} title="No webhooks yet" description="Add the address of your server above." /> : (
          <Table><THead><TR><TH>Address</TH><TH>Events</TH><TH>Last delivery</TH><TH>Status</TH><TH /></TR></THead><TBody>
            {hooks.map((h) => (
              <TR key={h.id}>
                <TD className="max-w-xs break-all font-medium text-ink">{h.url}</TD>
                <TD className="text-muted">{h.events.join(", ")}</TD>
                <TD className="whitespace-nowrap text-muted">{h.lastAt ? `${h.lastStatus} · ${timeAgo(h.lastAt)}` : "None yet"}</TD>
                <TD>{h.isActive ? <Badge tone="green">On</Badge> : <Badge tone={h.failures >= 10 ? "red" : "gray"}>{h.failures >= 10 ? "Off after repeated failures" : "Off"}</Badge>}</TD>
                <TD><div className="flex justify-end gap-1">
                  <ActionButton action={testWebhook.bind(null, h.id)} variant="outline">Send test</ActionButton>
                  <ActionButton action={setWebhookActive.bind(null, h.id, !h.isActive)} variant="ghost">{h.isActive ? "Switch off" : "Switch on"}</ActionButton>
                  <ActionButton action={deleteWebhook.bind(null, h.id)} variant="ghost" confirm="Remove this webhook?" className="text-red-600 hover:bg-red-50">Remove</ActionButton>
                </div></TD>
              </TR>
            ))}
          </TBody></Table>
        )}
      </Section>
      <Section title="How to verify a request" description="Every request is a JSON POST with these headers.">
        <ul className="space-y-1.5 text-sm text-muted">
          <li><code className="text-ink">X-NexHR-Event</code>: the event name, for example employee.created</li>
          <li><code className="text-ink">X-NexHR-Timestamp</code>: Unix time in seconds. Reject requests older than five minutes.</li>
          <li><code className="text-ink">X-NexHR-Signature</code>: <code>sha256=</code> followed by the HMAC-SHA256 of <code>timestamp + &quot;.&quot; + raw body</code>, using your signing secret.</li>
        </ul>
        <p className="mt-3 text-sm text-muted">Answer with any 2xx status within 6 seconds. A failed delivery is tried once more. After 10 failures in a row the webhook switches itself off.</p>
      </Section>
    </>
  );
}
