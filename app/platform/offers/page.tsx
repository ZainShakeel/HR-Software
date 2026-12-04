import { ArrowLeftRight, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requirePlatform } from "@/lib/session";
import { fmtDate, ymd } from "@/lib/dates";
import { Badge, Button, Checkbox, Field, FormGrid, Input, PageHeader, Section, Select, Textarea } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { OfferCard } from "@/components/marketing/OfferCard";
import { BUILT_IN_OFFER, bulletsToText, OFFER_PLACEMENTS, OFFER_TEMPLATES, PLACEMENT_SECTION, placementOf, readBullets, safeHref, starterOffer, templateOf, type PublicOffer } from "@/lib/offers";
import { addOfferFromTemplate, deleteOffer, saveOffer, setOfferActive, swapOfferOrder } from "../actions";

export const metadata = { title: "Offers" };

type Row = Awaited<ReturnType<typeof db.offer.findMany>>[number];
const toPublic = (o: Row): PublicOffer => ({
  id: o.id, version: String(o.updatedAt.getTime()), template: templateOf(o.template).key, placement: placementOf(o.placement),
  badge: o.badge, title: o.title, highlight: o.highlight, text: o.text, bigText: o.bigText, bigLabel: o.bigLabel, code: o.code,
  endsAt: o.endsAt ? o.endsAt.toISOString() : null, bullets: readBullets(o.bullets),
  primaryLabel: o.primaryLabel, primaryHref: safeHref(o.primaryHref, "/register"), secondaryLabel: o.secondaryLabel, secondaryHref: o.secondaryLabel ? safeHref(o.secondaryHref, "/contact") : null,
});

function OfferForm({ o }: { o: Row }) {
  return (
    <ActionForm action={saveOffer} submitLabel="Save offer" resetOnSuccess={false}>
      <input type="hidden" name="id" value={o.id} />
      <FormGrid>
        <Field label="Name" required hint="Only you see this"><Input name="name" defaultValue={o.name} required maxLength={80} /></Field>
        <Field label="Layout" required>
          <Select name="template" defaultValue={templateOf(o.template).key}>{OFFER_TEMPLATES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}</Select>
        </Field>
      </FormGrid>
      <Field label="Order" required hint="The 1st pop-up opens at the third section of a page, the 2nd at the sixth. Activating this offer replaces the one already live in that position.">
        <Select name="placement" defaultValue={placementOf(o.placement)}>{OFFER_PLACEMENTS.map((p) => <option key={p.key} value={p.key}>{p.label}: {p.description}</option>)}</Select>
      </Field>
      <FormGrid>
        <Field label="Badge" hint="Small label above the headline"><Input name="badge" defaultValue={o.badge ?? ""} maxLength={40} /></Field>
        <Field label="Headline" required><Input name="title" defaultValue={o.title} required maxLength={120} /></Field>
      </FormGrid>
      <Field label="Headline, coloured part" hint="Optional second part of the headline, shown in another colour"><Input name="highlight" defaultValue={o.highlight ?? ""} maxLength={120} /></Field>
      <Field label="Text"><Textarea name="text" defaultValue={o.text ?? ""} rows={2} maxLength={300} /></Field>
      <FormGrid cols={3}>
        <Field label="Big figure" hint='e.g. "20%" or "14"'><Input name="bigText" defaultValue={o.bigText ?? ""} maxLength={8} /></Field>
        <Field label="Label beside it" hint='e.g. "off yearly plans"'><Input name="bigLabel" defaultValue={o.bigLabel ?? ""} maxLength={40} /></Field>
        <Field label="Coupon code"><Input name="code" defaultValue={o.code ?? ""} maxLength={24} /></Field>
      </FormGrid>
      <Field label="Points (up to three)" hint="One per line, written as: Title | short description"><Textarea name="bullets" defaultValue={bulletsToText(readBullets(o.bullets))} rows={3} /></Field>
      <FormGrid>
        <Field label="Main button"><Input name="primaryLabel" defaultValue={o.primaryLabel} maxLength={40} /></Field>
        <Field label="Main button link" hint="A page like /register, or a full https:// address"><Input name="primaryHref" defaultValue={o.primaryHref} maxLength={300} /></Field>
        <Field label="Second button" hint="Leave empty to hide it"><Input name="secondaryLabel" defaultValue={o.secondaryLabel ?? ""} maxLength={40} /></Field>
        <Field label="Second button link"><Input name="secondaryHref" defaultValue={o.secondaryHref ?? ""} maxLength={300} /></Field>
      </FormGrid>
      <Field label="Ends on" hint="Optional. The offer stops showing after this day (and the Deadline layout counts down to it)."><Input type="date" name="endsOn" defaultValue={ymd(o.endsAt)} className="max-w-[12rem]" /></Field>
      <Checkbox name="showOnPlans" defaultChecked={o.showOnPlans} label={'Also show this discount on the plan prices (uses the big figure, e.g. "40%"), while this offer is live'} />
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12.5px] leading-relaxed text-amber-900">Only promise what you will honour: a discount, code or deadline shown here is an offer to every visitor.</p>
    </ActionForm>
  );
}

/** A scaled-down, non-clickable rendering of the real pop-up card. `large` is used in the View window. */
function Preview({ offer, large }: { offer: PublicOffer; large?: boolean }) {
  return (
    <div className="grid place-items-center overflow-hidden rounded-2xl bg-[#3a3f63] p-5" aria-hidden>
      <div className={`pointer-events-none w-full max-w-[940px] select-none ${large ? "[zoom:0.7] sm:[zoom:0.9]" : "[zoom:0.62] sm:[zoom:0.72]"}`}><div className="mx-auto w-fit max-w-full overflow-hidden rounded-3xl shadow-2xl"><OfferCard offer={offer} preview /></div></div>
    </div>
  );
}

/** Small fixed-height thumbnail of a design for the design picker. */
function Thumb({ offer }: { offer: PublicOffer }) {
  return (
    <div className="grid h-44 place-items-center overflow-hidden bg-[#3a3f63] px-3" aria-hidden>
      <div className="pointer-events-none w-full select-none [zoom:0.3]"><div className="mx-auto w-fit max-w-full overflow-hidden rounded-3xl shadow-2xl"><OfferCard offer={offer} preview /></div></div>
    </div>
  );
}

export default async function OffersPage() {
  await requirePlatform("offers");
  const rows = await db.offer.findMany({ orderBy: [{ isActive: "desc" }, { updatedAt: "desc" }] });
  const now = new Date();
  const liveIn = (slot: string) => rows.find((r) => r.isActive && placementOf(r.placement) === slot && (!r.endsAt || r.endsAt > now));

  return (
    <>
      <PageHeader title="Offers" description="Pop-ups on the website. A visitor can see two: the 1st at the third section of a page and the 2nd at the sixth. One offer can be live in each." />

      {rows.length === 0 ? (
        <div className="mb-6 rounded-xl border border-line bg-white px-4 py-3 text-[13.5px] leading-relaxed text-muted">No offers created yet, so the website shows the built-in welcome offer as the 1st pop-up (previewed below). Add an offer and activate it to replace it.</div>
      ) : (
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          {OFFER_PLACEMENTS.map((p, i) => { const o = liveIn(p.key); return (
            <div key={p.key} className={`rounded-xl border px-4 py-3 ${o ? "border-emerald-200 bg-emerald-50" : "border-line bg-white"}`}>
              <div className="text-[12px] font-semibold uppercase tracking-wide text-muted">{p.label} · section {PLACEMENT_SECTION[p.key]}</div>
              <div className={`mt-1 text-[14.5px] font-semibold ${o ? "text-emerald-900" : "text-ink"}`}>{o ? o.name : "Nothing live"}</div>
              <div className="mt-0.5 text-[12.5px] text-muted">{o ? <>Live now{o.endsAt && <> until {fmtDate(o.endsAt)}</>}. {p.description}</> : <>No pop-up in this place. {p.description}</>}</div>
            </div>
          ); })}
          <div className="sm:col-span-2"><ActionButton action={swapOfferOrder} variant="outline"><ArrowLeftRight className="h-3.5 w-3.5" />Swap 1st and 2nd</ActionButton></div>
        </div>
      )}

      <Section title="Add an offer" description={`${OFFER_TEMPLATES.length} designs. View one to see it full size with example wording, then add it as a draft and edit the wording.`}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {OFFER_TEMPLATES.map((t, i) => (
            <div key={t.key} className="flex flex-col overflow-hidden rounded-xl border border-line">
              <Thumb offer={starterOffer(t.key)} />
              <div className="flex flex-1 flex-col p-4">
                <div className="text-[14px] font-semibold text-ink">{i + 1}. {t.label}</div>
                <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-muted">{t.description}</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Modal trigger={<Button variant="outline" size="sm" className="w-full justify-center"><Eye className="h-3.5 w-3.5" />View</Button>} title={t.label} description={`Example wording. You can change: ${t.uses.toLowerCase()}.`} size="xl">
                    <Preview offer={starterOffer(t.key)} large />
                    <div className="mt-4 flex justify-end"><ActionButton action={addOfferFromTemplate.bind(null, t.key)} variant="secondary"><Plus className="h-3.5 w-3.5" />Add this design</ActionButton></div>
                  </Modal>
                  <ActionButton action={addOfferFromTemplate.bind(null, t.key)} variant="secondary" className="w-full justify-center"><Plus className="h-3.5 w-3.5" />Add</ActionButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {rows.length === 0 ? (
        <Section className="mt-6" title="Built-in welcome offer" description="Shown until you create your own.">
          <Preview offer={BUILT_IN_OFFER} />
        </Section>
      ) : (
        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          {rows.map((o) => {
            const expired = !!o.endsAt && o.endsAt <= now;
            return (
              <Section key={o.id} title={o.name} description={`${OFFER_PLACEMENTS.find((p) => p.key === placementOf(o.placement))!.label} · ${templateOf(o.template).label}${o.endsAt ? ` · ${expired ? "ended" : "ends"} ${fmtDate(o.endsAt)}` : ""}`}
                actions={o.isActive && !expired ? <span className="flex items-center gap-1.5">{o.showOnPlans && <Badge tone="blue">On plan prices</Badge>}<Badge tone="green">Live on website</Badge></span> : expired ? <Badge tone="red">Ended</Badge> : <Badge tone="gray">Draft</Badge>}>
                <Preview offer={toPublic(o)} />
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {o.isActive
                    ? <ActionButton action={setOfferActive.bind(null, o.id, false)} variant="outline">Switch off</ActionButton>
                    : <ActionButton action={setOfferActive.bind(null, o.id, true)} variant="secondary" confirm={liveIn(placementOf(o.placement)) ? `Show "${o.name}" on the website instead of "${liveIn(placementOf(o.placement))!.name}"?` : undefined}>Activate on website</ActionButton>}
                  <Modal trigger={<Button variant="outline" size="sm"><Pencil className="h-3.5 w-3.5" />Edit</Button>} title={`Edit offer: ${o.name}`} size="lg"><OfferForm o={o} /></Modal>
                  <ActionButton action={deleteOffer.bind(null, o.id)} variant="ghost" size="icon" title="Delete offer" confirm={`Delete the offer "${o.name}"?`} className="ml-auto text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></ActionButton>
                </div>
              </Section>
            );
          })}
        </div>
      )}
    </>
  );
}
