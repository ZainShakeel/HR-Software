import { MessageSquareQuote, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requirePlatform } from "@/lib/session";
import { Badge, Button, Checkbox, EmptyState, Field, FormGrid, Input, PageHeader, Section, Select, Table, TBody, TD, TH, THead, TR, Textarea } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { ReviewsWall } from "@/components/marketing/Reviews";
import { deleteTestimonial, saveTestimonial, setTestimonialPublished } from "../actions";

export const metadata = { title: "Reviews" };

type T = { id: string; name: string; role: string | null; company: string | null; headline: string | null; quote: string; rating: number; isPublished: boolean; sortOrder: number };

function ReviewForm({ t }: { t?: T }) {
  return (
    <ActionForm action={saveTestimonial} submitLabel={t ? "Save review" : "Add review"} resetOnSuccess={!t}>
      {t && <input type="hidden" name="id" value={t.id} />}
      <FormGrid>
        <Field label="Customer name" required><Input name="name" defaultValue={t?.name} required maxLength={80} /></Field>
        <Field label="Job title"><Input name="role" defaultValue={t?.role ?? ""} maxLength={80} placeholder="e.g. HR Manager" /></Field>
        <Field label="Company"><Input name="company" defaultValue={t?.company ?? ""} maxLength={80} /></Field>
        <Field label="Rating" required>
          <Select name="rating" defaultValue={String(t?.rating ?? 5)}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n === 1 ? "" : "s"}</option>)}</Select>
        </Field>
      </FormGrid>
      <Field label="Headline" hint="A short title, e.g. Payroll in an afternoon"><Input name="headline" defaultValue={t?.headline ?? ""} maxLength={80} /></Field>
      <Field label="Review" required hint="The customer's own words, up to 600 characters"><Textarea name="quote" defaultValue={t?.quote} rows={4} maxLength={600} required /></Field>
      <FormGrid>
        <Field label="Order" hint="Lower numbers come first"><Input name="sortOrder" type="number" defaultValue={t?.sortOrder ?? 0} /></Field>
        <div className="flex items-end pb-2"><Checkbox name="isPublished" defaultChecked={t?.isPublished ?? false} label="Publish on the website" /></div>
      </FormGrid>
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12.5px] leading-relaxed text-amber-900">Publish only genuine reviews from real customers who agreed to be quoted. Invented reviews mislead visitors and can breach consumer-protection and advertising rules.</p>
    </ActionForm>
  );
}

export default async function ReviewsPage() {
  await requirePlatform("reviews");
  const rows = await db.testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  const published = rows.filter((r) => r.isPublished);
  return (
    <>
      <PageHeader title="Reviews" description="Customer reviews for the public website. The reviews section appears on the home page as soon as one review is published."
        actions={<Modal trigger={<Button><Plus className="h-4 w-4" />Add review</Button>} title="Add a customer review" size="lg"><ReviewForm /></Modal>} />

      <Section padded={false} title={`${rows.length} review${rows.length === 1 ? "" : "s"}`} description={`${published.length} published on the website`}>
        {rows.length === 0 ? <EmptyState icon={<MessageSquareQuote />} title="No reviews yet" description="Add a review from a real customer, then publish it to show the reviews section on the website." /> : (
          <Table>
            <THead><TR><TH>Customer</TH><TH>Review</TH><TH>Rating</TH><TH>Status</TH><TH /></TR></THead>
            <TBody>
              {rows.map((r) => (
                <TR key={r.id}>
                  <TD className="whitespace-nowrap"><div className="font-medium text-ink">{r.name}</div><div className="text-xs text-muted">{[r.role, r.company].filter(Boolean).join(" · ") || "—"}</div></TD>
                  <TD className="max-w-[420px]">{r.headline && <div className="font-medium text-ink">{r.headline}</div>}<div className="line-clamp-2 text-[13px] text-muted">{r.quote}</div></TD>
                  <TD className="whitespace-nowrap"><span className="inline-flex items-center gap-1 tabular-nums"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{r.rating}</span></TD>
                  <TD>{r.isPublished ? <Badge tone="green">Published</Badge> : <Badge tone="gray">Draft</Badge>}</TD>
                  <TD className="text-right">
                    <span className="inline-flex items-center gap-1.5">
                      <ActionButton action={setTestimonialPublished.bind(null, r.id, !r.isPublished)} variant={r.isPublished ? "outline" : "secondary"}>{r.isPublished ? "Unpublish" : "Publish"}</ActionButton>
                      <Modal trigger={<Button variant="outline" size="sm"><Pencil className="h-3.5 w-3.5" />Edit</Button>} title="Edit review" size="lg"><ReviewForm t={r} /></Modal>
                      <ActionButton action={deleteTestimonial.bind(null, r.id)} variant="ghost" size="icon" title="Delete review" confirm={`Delete the review by ${r.name}?`} className="text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></ActionButton>
                    </span>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Section>

      {rows.length > 0 && (
        <Section className="mt-6" title="Preview" description="How the reviews wall looks. This preview includes drafts; the website shows published reviews only.">
          <div className="rounded-2xl bg-canvas p-4 sm:p-6"><ReviewsWall reviews={rows} /></div>
        </Section>
      )}
    </>
  );
}
