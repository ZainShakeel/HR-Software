/**
 * Reviews wall: three columns of review cards that scroll by themselves (pausing on hover).
 * `ReviewsWall` is pure presentation; `Reviews` (server) loads the published reviews for the public site.
 */
import { Star } from "lucide-react";
import { db } from "@/lib/db";

export interface ReviewItem { id: string; name: string; role: string | null; company: string | null; headline: string | null; quote: string; rating: number; /** "highlight" cards describe the product: no stars, no person */ kind?: "review" | "highlight" }

const TONES = ["bg-brand-100 text-brand-700", "bg-sky-100 text-sky-700", "bg-violet-100 text-violet-700", "bg-amber-100 text-amber-800", "bg-rose-100 text-rose-700", "bg-teal-100 text-teal-700"];
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

function Card({ r }: { r: ReviewItem }) {
  const tone = TONES[[...r.name].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
  if (r.kind === "highlight") {
    return (
      <article className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgb(21_26_51/0.04),0_14px_30px_-22px_rgb(21_26_51/0.35)]">
        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-semibold uppercase tracking-[0.1em] ${tone}`}>{r.name}</span>
        <p className="mt-3 text-[16px] font-semibold leading-snug text-ink">{r.headline}</p>
        <p className="mt-2 text-[14px] leading-relaxed text-ink/75">{r.quote}</p>
      </article>
    );
  }
  return (
    <figure className="rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgb(21_26_51/0.04),0_14px_30px_-22px_rgb(21_26_51/0.35)]">
      <div className="flex items-center gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((i) => <Star key={i} aria-hidden className={`h-4 w-4 ${i <= r.rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`} />)}
      </div>
      {r.headline && <p className="mt-3 text-[15px] font-semibold leading-snug text-ink">{r.headline}</p>}
      <blockquote className="mt-2 text-[14px] leading-relaxed text-ink/75">{r.quote}</blockquote>
      <figcaption className="mt-4 flex items-center gap-3 border-t border-line pt-4">
        <span aria-hidden className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[13px] font-bold ${tone}`}>{initials(r.name)}</span>
        <span className="min-w-0">
          <span className="block truncate text-[14px] font-semibold text-ink">{r.name}</span>
          {(r.role || r.company) && <span className="block truncate text-[12.5px] text-muted">{[r.role, r.company].filter(Boolean).join(" · ")}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/** One self-scrolling column. The list is rendered twice so the loop is seamless. */
function Column({ items, duration, reverse, className }: { items: ReviewItem[]; duration: number; reverse?: boolean; className?: string }) {
  if (!items.length) return null;
  return (
    <div className={`rv-col overflow-hidden ${className ?? ""}`}>
      <div className="rv-track flex flex-col gap-4" style={{ animationDuration: `${duration}s`, animationDirection: reverse ? "reverse" : "normal" }}>
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy === 1} className="flex flex-col gap-4">
            {items.map((r) => <Card key={`${copy}-${r.id}`} r={r} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReviewsWall({ reviews }: { reviews: ReviewItem[] }) {
  // Deal the reviews into three columns; short lists are repeated so every column has enough to scroll.
  const base = reviews.length >= 6 ? reviews : Array.from({ length: Math.ceil(6 / Math.max(1, reviews.length)) }, () => reviews).flat();
  const cols: ReviewItem[][] = [[], [], []];
  base.forEach((r, i) => cols[i % 3]!.push(r));
  return (
    <div className="rv-wall relative grid h-[560px] gap-4 overflow-hidden sm:h-[620px] md:grid-cols-2 lg:grid-cols-3">
      <style>{`
        @keyframes rv-scroll { from { transform: translateY(0); } to { transform: translateY(calc(-50% - 0.5rem)); } }
        .rv-track { animation: rv-scroll linear infinite; will-change: transform; }
        .rv-wall:hover .rv-track, .rv-wall:focus-within .rv-track { animation-play-state: paused; }
        .rv-wall { -webkit-mask-image: linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent); mask-image: linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent); }
        @media (prefers-reduced-motion: reduce) { .rv-track { animation: none; } .rv-wall { overflow-y: auto; } }
      `}</style>
      <Column items={cols[0]!} duration={38} />
      <Column items={cols[1]!} duration={46} reverse className="hidden md:block" />
      <Column items={cols[2]!} duration={42} className="hidden lg:block" />
    </div>
  );
}

/** Shown until genuine customer reviews are published: what the product does, in the same scrolling wall. No invented customers. */
const HIGHLIGHTS: ReviewItem[] = ([
  ["Payroll", "Month end becomes a review", "Attendance, leave, overtime, loans and expenses flow into a draft payroll, so you check the numbers instead of rebuilding them."],
  ["Attendance", "Check-in you can rely on", "People check in from the web inside the radius of their office, and lates, half days and overtime are worked out by your rules."],
  ["Leave", "Balances nobody has to ask about", "Everyone sees their own balance, managers approve in a click, and accrual and carry-forward happen on schedule."],
  ["People", "One record per employee", "Personal details, documents, job history and assets live in one profile from joining day to final settlement."],
  ["Onboarding", "New hires start organised", "Adding an employee creates their login, leave balances, salary structure and a checklist for HR, the manager and the employee."],
  ["Recruitment", "From application to employee", "Publish a job to your careers page, move candidates through the pipeline and convert the hire without retyping anything."],
  ["Loans and expenses", "Settled through payroll", "Approved loan instalments are deducted and expense claims reimbursed in the next payroll automatically."],
  ["Performance", "Reviews that actually finish", "Goals with progress, review cycles with self and manager assessments, and reminders until every review is complete."],
  ["Your company address", "A sign-in page of your own", "Each company gets its own address and branded sign-in page, and only its people can sign in there."],
  ["Automation", "Routine work runs itself", "Attendance closing, leave rollover, draft payroll and expiry reminders run on a schedule you can see and control."],
  ["Reports", "Answers without spreadsheets", "Headcount, attendance, leave and payroll reports with filters and exports for managers and admins."],
  ["Payslips", "Clear for every employee", "Each person opens their own payslip with earnings, deductions and attendance for the month, ready to print."],
] as const).map(([name, headline, quote], i) => ({ id: `h${i}`, name, role: null, company: null, headline, quote, rating: 0, kind: "highlight" as const }));

/** Public section: genuine reviews once any are published, otherwise the product highlights. */
export async function Reviews() {
  const reviews: ReviewItem[] = await db.testimonial.findMany({ where: { isPublished: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 60 }).catch(() => []);
  const real = reviews.length > 0;
  const avg = real ? reviews.reduce((x, r) => x + r.rating, 0) / reviews.length : 0;
  return (
    <section aria-labelledby="reviews-title" className="bg-canvas">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-8 sm:py-28">
        <div className="mb-10 flex flex-col gap-6 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600">{real ? "Reviews" : "Why NexHR"}</p>
            <h2 id="reviews-title" className="mt-4 font-display text-[34px] font-bold leading-[1.1] tracking-tight text-ink sm:text-[44px]">{real ? "What HR teams say about NexHR" : "Why HR teams choose NexHR"}</h2>
          </div>
          <div className="max-w-sm">
            {real && reviews.length >= 3 && (
              <p className="flex items-center gap-2 text-[14px] text-ink">
                <span className="flex items-center gap-0.5" aria-hidden>{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`h-4 w-4 ${i <= Math.round(avg) ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`} />)}</span>
                <span><b className="font-semibold">{avg.toFixed(1)} out of 5</b> from {reviews.length} reviews</span>
              </p>
            )}
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{real ? "In their own words: what changed for teams after moving their HR and payroll to NexHR." : "What changes when attendance, leave and payroll share one record. Hover to pause."}</p>
            <a href="/register" className="mt-4 inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-[14.5px] font-semibold text-white hover:bg-brand-700">Start free trial</a>
          </div>
        </div>
        <ReviewsWall reviews={real ? reviews : HIGHLIGHTS} />
      </div>
    </section>
  );
}
