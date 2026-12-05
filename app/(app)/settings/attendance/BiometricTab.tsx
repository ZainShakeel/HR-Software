import { Fingerprint } from "lucide-react";
import { db } from "@/lib/db";
import type { Session } from "@/lib/session";
import { appUrl } from "@/lib/notify";
import { timeAgo } from "@/lib/dates";
import { Button, EmptyState, Field, FormGrid, Input, LinkButton, Section, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { addDevice, importDeviceLog, removeDevice } from "./biometric-actions";
import { BiometricImport } from "./BiometricImport";

/** Settings -> Attendance -> Biometric: upload a machine's log, register machines that push by themselves, see who has no ID yet. */
export async function BiometricTab({ s }: { s: Session }) {
  const [devices, withId, total, missing] = await Promise.all([
    db.biometricDevice.findMany({ where: { companyId: s.companyId }, orderBy: { createdAt: "asc" } }),
    db.employee.count({ where: { companyId: s.companyId, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] }, biometricId: { not: null } } }),
    db.employee.count({ where: { companyId: s.companyId, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] } } }),
    db.employee.findMany({ where: { companyId: s.companyId, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] }, biometricId: null }, orderBy: { code: "asc" }, take: 8, select: { id: true, code: true, firstName: true, lastName: true } }),
  ]);
  const host = appUrl("").replace(/^https?:\/\//, "").replace(/\/$/, "");
  return (
    <div className="space-y-6">
      <Section title="How machine IDs match employees" description="A fingerprint or face machine only knows an ID number. NexHR matches it to a person in this order.">
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-muted">
          <li>The <span className="font-medium text-ink">Biometric ID</span> saved on the employee (profile, Job tab, Change shift / work terms).</li>
          <li>The employee code, if the machine uses it exactly (for example EMP-0009).</li>
          <li>The number in the code: machine ID 9 matches EMP-0009, as long as only one employee has that number.</li>
        </ol>
        <p className="mt-3 text-sm text-muted">{withId} of {total} current employees have a Biometric ID set.{missing.length > 0 && <> Without one yet: {missing.map((e) => `${e.firstName} ${e.lastName} (${e.code})`).join(", ")}{total - withId > missing.length ? " and others" : ""}.</>}</p>
        <p className="mt-2 text-sm text-muted">For each person and day, the first touch is the check-in and the last touch is the check-out. Days an admin entered by hand are never overwritten.</p>
      </Section>

      <Section title="Upload a log file" description="Works with any machine that can export its attendance log to a USB drive.">
        <BiometricImport action={importDeviceLog} />
      </Section>

      <Section padded={false} title="Machines that send attendance by themselves" description="For ZKTeco and compatible machines with a Cloud server (ADMS) setting."
        actions={<Modal trigger={<Button size="sm">Register a machine</Button>} title="Register an attendance machine" description="The serial number is on the machine's label and in its System info screen.">
          <ActionForm action={addDevice} submitLabel="Register">
            <FormGrid>
              <Field label="Name" required hint="e.g. Main gate"><Input name="name" required maxLength={60} /></Field>
              <Field label="Serial number" required><Input name="serial" required maxLength={60} autoCapitalize="characters" /></Field>
            </FormGrid>
          </ActionForm>
        </Modal>}>
        {devices.length === 0 ? <EmptyState icon={<Fingerprint />} title="No machines registered" description="Register a machine's serial number, then point the machine at this server (steps below)." /> : (
          <Table>
            <THead><TR><TH>Name</TH><TH>Serial number</TH><TH>Last contact</TH><TH className="text-right">Punches received</TH><TH /></TR></THead>
            <TBody>
              {devices.map((d) => (
                <TR key={d.id}>
                  <TD className="font-medium text-ink">{d.name}</TD>
                  <TD><code className="font-mono text-[12.5px]">{d.serial}</code></TD>
                  <TD className="text-muted">{d.lastSeenAt ? timeAgo(d.lastSeenAt) : "Never. Check the machine's server settings."}</TD>
                  <TD className="text-right tabular-nums">{d.received}</TD>
                  <TD className="text-right"><ActionButton action={removeDevice.bind(null, d.id)} variant="ghost" confirm={`Remove ${d.name}? It will no longer be able to send attendance.`} className="text-red-600 hover:bg-red-50 hover:text-red-700">Remove</ActionButton></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
        <div className="border-t border-line p-5 text-sm leading-relaxed text-muted">
          <p className="font-medium text-ink">On the machine (Menu, Comm., Cloud Server Setting or ADMS)</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Server address: <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[12.5px] text-ink">{host}</code></li>
            <li>Server port: <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[12.5px] text-ink">443</code>, with HTTPS switched on</li>
            <li>The machine then sends each touch within about a minute. "Last contact" above shows when it last reached the server.</li>
          </ul>
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[13px] text-amber-900">This connection follows the published ZKTeco push protocol and passes our simulated tests, but it has not yet been tried with a physical machine. If a machine does not connect, use the log file upload above, which works with every machine, and tell us the model.</p>
        </div>
      </Section>

      <Section title="Other systems" description="A script or another attendance system can send punches through the API.">
        <p className="text-sm text-muted">Create an API key with the <span className="font-medium text-ink">Send attendance</span> permission and post punches to <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[12.5px] text-ink">/api/v1/attendance/punches</code>.</p>
        <div className="mt-3"><LinkButton href="/settings/integrations" variant="outline">Open Integrations & API</LinkButton></div>
      </Section>
    </div>
  );
}
