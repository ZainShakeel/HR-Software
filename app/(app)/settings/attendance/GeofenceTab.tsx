import { MapPin, MapPinOff, Pencil, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import type { Session } from "@/lib/session";
import { fullName, humanize } from "@/lib/format";
import { Badge, Button, Checkbox, EmptyState, Field, FilterBar, FormGrid, Input, Person, Section, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { GeoButton } from "@/components/people/GeoButton";
import { InlineSelect } from "@/components/helpdesk/controls";
import { geofenceEnforced } from "@/lib/attendance/engine";
import { saveBranchFence, saveGeofencePolicy, setEmployeeGeofence, setRoleGeofence } from "./geofence-actions";

const km = (m: number) => `${Number((m / 1000).toFixed(2))} km`;
const MODE_OPTIONS = [{ value: "DEFAULT", label: "Follow company setting" }, { value: "REQUIRED", label: "Always required" }, { value: "EXEMPT", label: "Exempt (anywhere)" }];
const GROUPS = [
  { key: "ADMINS", label: "Admins and HR", hint: "Owner and HR admins", roles: ["OWNER", "HR_ADMIN"] },
  { key: "MANAGERS", label: "Managers", hint: "People with the Manager role", roles: ["MANAGER"] },
  { key: "EMPLOYEES", label: "Employees", hint: "Everyone else", roles: ["EMPLOYEE"] },
];

export async function GeofenceTab({ s, q }: { s: Session; q: string }) {
  const [settings, branches, people] = await Promise.all([
    db.companySettings.findUnique({ where: { companyId: s.companyId }, select: { geofenceRequired: true, geofenceCheckOut: true, allowRemoteCheckIn: true } }),
    db.branch.findMany({ where: { companyId: s.companyId }, orderBy: [{ isHeadOffice: "desc" }, { name: "asc" }], include: { _count: { select: { employees: true } } } }),
    db.employee.findMany({
      where: { companyId: s.companyId, status: { in: ["ACTIVE", "PROBATION", "NOTICE_PERIOD"] } },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
      select: { id: true, firstName: true, lastName: true, code: true, workMode: true, geofenceMode: true, user: { select: { role: true } }, branch: { select: { name: true, latitude: true, longitude: true } } },
    }),
  ]);
  const policy = { geofenceRequired: settings?.geofenceRequired ?? false, allowRemoteCheckIn: settings?.allowRemoteCheckIn ?? true };
  const needle = q.trim().toLowerCase();
  const shown = needle ? people.filter((p) => `${fullName(p)} ${p.code} ${p.branch?.name ?? ""}`.toLowerCase().includes(needle)) : people;
  const fencedBranches = branches.filter((b) => b.latitude != null && b.longitude != null).length;

  return (
    <div className="space-y-6">
      {/* 1. master switch */}
      <Section title="Geofencing" description="When it is on, people can only check in while they are inside the radius of their office."
        actions={<Badge tone={policy.geofenceRequired ? "green" : "gray"}>{policy.geofenceRequired ? "On" : "Off"}</Badge>}>
        <ActionForm action={saveGeofencePolicy} submitLabel="Save" resetOnSuccess={false}>
          <div className="grid gap-3">
            <Checkbox name="geofenceRequired" defaultChecked={policy.geofenceRequired} label={<span><b className="font-semibold">Turn geofencing on</b> <span className="text-muted">· check-in is refused outside the office radius</span></span>} />
            <Checkbox name="geofenceCheckOut" defaultChecked={settings?.geofenceCheckOut ?? false} label={<span>Also require the office location when checking <b className="font-semibold">out</b></span>} />
            <Checkbox name="allowRemoteCheckIn" defaultChecked={policy.allowRemoteCheckIn} label={<span>Let <b className="font-semibold">remote and hybrid</b> staff check in from anywhere</span>} />
          </div>
          {policy.geofenceRequired && fencedBranches === 0 && <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[13px] text-amber-900">Geofencing is on, but no office has a location yet, so nobody is being checked. Set a location below.</p>}
        </ActionForm>
      </Section>

      {/* 2. office locations */}
      <Section title="Office locations" description="The centre point and the radius, in kilometres, for each office." padded={false}>
        {branches.length === 0 ? <EmptyState icon={<MapPin />} title="No offices yet" description="Add a branch under Settings, Organization first." /> : (
          <Table>
            <THead><TR><TH>Office</TH><TH>Location</TH><TH>Radius</TH><TH className="text-right">People</TH><TH /></TR></THead>
            <TBody>
              {branches.map((b) => {
                const set = b.latitude != null && b.longitude != null;
                return (
                  <TR key={b.id}>
                    <TD><div className="font-medium text-ink">{b.name}{b.isHeadOffice && <Badge tone="brand" className="ml-2">Head office</Badge>}</div><div className="text-xs text-muted">{[b.address, b.city].filter(Boolean).join(", ") || "No address"}</div></TD>
                    <TD>{set ? <span className="inline-flex items-center gap-1.5 tabular-nums text-ink"><MapPin className="h-4 w-4 text-brand-600" />{b.latitude!.toFixed(5)}, {b.longitude!.toFixed(5)}</span> : <span className="inline-flex items-center gap-1.5 text-muted"><MapPinOff className="h-4 w-4" />Not set</span>}</TD>
                    <TD className="whitespace-nowrap tabular-nums">{set ? km(b.radius) : "—"}</TD>
                    <TD className="text-right tabular-nums">{b._count.employees}</TD>
                    <TD className="text-right">
                      <Modal trigger={<Button variant="outline" size="sm"><Pencil className="h-3.5 w-3.5" />{set ? "Edit" : "Set location"}</Button>} title={`Geofence: ${b.name}`} description="Stand at the office and use your current location, or paste the coordinates from a map.">
                        <ActionForm action={saveBranchFence.bind(null, b.id)} submitLabel="Save geofence" resetOnSuccess={false}>
                          <GeoButton />
                          <FormGrid>
                            <Field label="Latitude"><Input name="latitude" inputMode="decimal" defaultValue={b.latitude ?? ""} placeholder="e.g. 31.520400" /></Field>
                            <Field label="Longitude"><Input name="longitude" inputMode="decimal" defaultValue={b.longitude ?? ""} placeholder="e.g. 74.358700" /></Field>
                          </FormGrid>
                          <Field label="Radius (km)" required hint="0.1 km = 100 metres. A typical office uses 0.1 to 0.3 km.">
                            <Input name="radiusKm" type="number" min="0.02" max="50" step="0.01" defaultValue={Number((b.radius / 1000).toFixed(2))} required />
                          </Field>
                          <p className="text-xs text-muted">Leave latitude and longitude empty to remove this office's geofence.</p>
                        </ActionForm>
                      </Modal>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </Section>

      {/* 3. by role */}
      <Section title="Who it applies to" description="Set a rule for a whole group, then fine-tune individual people below. A person's own rule always wins over the company setting.">
        <div className="grid gap-3 md:grid-cols-3">
          {GROUPS.map((g) => {
            const members = people.filter((p) => g.roles.includes(p.user?.role ?? "EMPLOYEE"));
            const enforced = members.filter((p) => p.branch?.latitude != null && geofenceEnforced(p, policy)).length;
            return (
              <div key={g.key} className="rounded-xl border border-line p-4">
                <div className="flex items-start justify-between gap-2">
                  <div><div className="text-[15px] font-semibold text-ink">{g.label}</div><div className="text-xs text-muted">{g.hint} · {members.length} {members.length === 1 ? "person" : "people"}</div></div>
                  <Badge tone={enforced === 0 ? "gray" : enforced === members.length ? "green" : "amber"}>{enforced} of {members.length} fenced</Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <ActionButton action={setRoleGeofence.bind(null, g.key, "REQUIRED")} variant="primary" confirm={`Always require the office location for ${g.label.toLowerCase()}?`}>On</ActionButton>
                  <ActionButton action={setRoleGeofence.bind(null, g.key, "EXEMPT")} variant="outline" confirm={`Let ${g.label.toLowerCase()} check in from anywhere?`}>Off</ActionButton>
                  <ActionButton action={setRoleGeofence.bind(null, g.key, "DEFAULT")} variant="ghost">Follow company</ActionButton>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* 4. per person */}
      <Section title="People" description={`${shown.length} of ${people.length} shown`} padded={false}
        actions={<FilterBar action="/settings/attendance"><input type="hidden" name="tab" value="geofencing" /><Input name="q" defaultValue={q} placeholder="Search name, code or office" className="w-64 max-w-full" /><Button type="submit" variant="outline">Search</Button></FilterBar>}>
        {shown.length === 0 ? <EmptyState icon={<ShieldCheck />} title="Nobody matches" /> : (
          <Table>
            <THead><TR><TH>Employee</TH><TH>Role</TH><TH>Office</TH><TH>Work mode</TH><TH>Rule</TH><TH>Result</TH></TR></THead>
            <TBody>
              {shown.map((p) => {
                const hasFence = p.branch?.latitude != null && p.branch?.longitude != null;
                const on = hasFence && geofenceEnforced(p, policy);
                return (
                  <TR key={p.id}>
                    <TD><Person name={fullName(p)} sub={p.code} href={`/people/${p.id}`} size={30} /></TD>
                    <TD className="whitespace-nowrap">{p.user?.role === "HR_ADMIN" ? "HR Admin" : humanize(p.user?.role ?? "EMPLOYEE")}</TD>
                    <TD className="whitespace-nowrap">{p.branch?.name ?? <span className="text-muted">No office</span>}</TD>
                    <TD className="whitespace-nowrap">{humanize(p.workMode)}</TD>
                    <TD><InlineSelect label={`Geofence rule for ${fullName(p)}`} value={p.geofenceMode} options={MODE_OPTIONS} action={setEmployeeGeofence.bind(null, p.id)} /></TD>
                    <TD>{on ? <Badge tone="green">Must be at the office</Badge> : !hasFence && (p.geofenceMode === "REQUIRED" || policy.geofenceRequired) ? <Badge tone="amber">Office has no location</Badge> : <Badge tone="gray">Anywhere</Badge>}</TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </Section>
    </div>
  );
}
