import { ClipboardList, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { isAdmin } from "@/lib/permissions";
import { fmtDate } from "@/lib/dates";
import { Badge, Button, EmptyState, Field, Input, PageHeader, Section, Textarea } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { answerSurvey, createSurvey, deleteSurvey, setSurveyOpen } from "./actions";

export const metadata = { title: "Surveys" };
const MIN_ANSWERS = 5; // below this, results stay hidden so a single answer cannot be traced to a person

export default async function SurveysPage() {
  const s = await requireSession();
  const admin = isAdmin(s);
  const surveys = await db.survey.findMany({ where: { companyId: s.companyId }, orderBy: { createdAt: "desc" }, take: 30 });
  const mine = s.employeeId ? new Set((await db.surveyVoter.findMany({ where: { employeeId: s.employeeId, surveyId: { in: surveys.map((x) => x.id) } }, select: { surveyId: true } })).map((v) => v.surveyId)) : new Set<string>();
  const stats = new Map<string, { n: number; promoters: number; detractors: number; avg: number; dist: number[]; comments: string[] }>();
  if (admin) {
    for (const sv of surveys) {
      const a = await db.surveyAnswer.findMany({ where: { surveyId: sv.id }, orderBy: { createdAt: "desc" }, select: { score: true, comment: true } });
      const dist = Array(11).fill(0); a.forEach((x) => dist[x.score]++);
      stats.set(sv.id, { n: a.length, promoters: a.filter((x) => x.score >= 9).length, detractors: a.filter((x) => x.score <= 6).length, avg: a.length ? a.reduce((t, x) => t + x.score, 0) / a.length : 0, dist, comments: a.map((x) => x.comment).filter((c): c is string => !!c).slice(0, 30) });
    }
  }
  return (
    <>
      <PageHeader title="Surveys" description="Quick anonymous pulse surveys. Answers are never linked to a name." actions={admin ? (
        <Modal trigger={<Button size="sm"><Plus className="h-4 w-4" />New survey</Button>} title="New pulse survey" description="Everyone is asked to rate from 0 to 10 and may add a comment.">
          <ActionForm action={createSurvey} submitLabel="Send to everyone">
            <Field label="Title" required><Input name="title" required maxLength={100} placeholder="e.g. December pulse" /></Field>
            <Field label="Question" required><Textarea name="question" rows={2} required maxLength={200} defaultValue="How likely are you to recommend this company as a place to work?" /></Field>
          </ActionForm>
        </Modal>) : undefined} />
      {surveys.length === 0 ? <Section><EmptyState icon={<ClipboardList />} title="No surveys yet" description={admin ? "Start a pulse survey to hear from your team." : "Nothing to answer right now."} /></Section> : (
        <div className="space-y-5">
          {surveys.map((sv) => {
            const st = stats.get(sv.id);
            const done = mine.has(sv.id);
            return (
              <Section key={sv.id} title={sv.title} description={`${sv.question} · started ${fmtDate(sv.createdAt)}`} actions={<Badge tone={sv.isOpen ? "green" : "gray"}>{sv.isOpen ? "Open" : "Closed"}</Badge>}>
                {sv.isOpen && s.employeeId && !done && (
                  <ActionForm action={answerSurvey} submitLabel="Submit answer">
                    <input type="hidden" name="surveyId" value={sv.id} />
                    <fieldset className="flex flex-wrap gap-2"><legend className="sr-only">Score</legend>
                      {Array.from({ length: 11 }, (_, i) => (
                        <label key={i} className="cursor-pointer"><input type="radio" name="score" value={i} required className="peer sr-only" /><span className="grid h-10 w-10 place-items-center rounded-lg border border-line text-sm font-medium text-ink peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400">{i}</span></label>
                      ))}
                    </fieldset>
                    <div className="flex justify-between text-xs text-muted"><span>Not likely</span><span>Very likely</span></div>
                    <Field label="Comment (optional)"><Textarea name="comment" rows={2} maxLength={500} /></Field>
                  </ActionForm>
                )}
                {done && <p className="text-sm text-emerald-700">You answered this survey. Thank you.</p>}
                {!done && !sv.isOpen && !admin && <p className="text-sm text-muted">This survey is closed.</p>}
                {admin && st && (
                  <div className="mt-4 border-t border-line pt-4">
                    {st.n < MIN_ANSWERS ? <p className="text-sm text-muted">{st.n} answer{st.n === 1 ? "" : "s"} so far. Results show once {MIN_ANSWERS} people have answered, to keep answers anonymous.</p> : (
                      <>
                        <div className="grid gap-3 sm:grid-cols-4">
                          {[["eNPS", Math.round(((st.promoters - st.detractors) / st.n) * 100)], ["Average", st.avg.toFixed(1)], ["Answers", st.n], ["Promoters", `${Math.round((st.promoters / st.n) * 100)}%`]].map(([l, v]) => <div key={String(l)} className="rounded-xl bg-canvas p-3"><div className="text-xs text-muted">{l}</div><div className="text-xl font-semibold text-ink">{v}</div></div>)}
                        </div>
                        <div className="mt-4 flex h-24 items-end gap-1.5" aria-label="Score distribution">
                          {st.dist.map((c, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1"><div className={`w-full rounded-t ${i >= 9 ? "bg-emerald-500" : i >= 7 ? "bg-slate-300" : "bg-red-400"}`} style={{ height: `${Math.max(2, (c / Math.max(...st.dist)) * 64)}px` }} /><span className="text-[11px] text-muted">{i}</span></div>)}
                        </div>
                        {st.comments.length > 0 && <ul className="mt-4 space-y-2">{st.comments.map((c, i) => <li key={i} className="rounded-lg bg-canvas px-3 py-2 text-sm text-ink">{c}</li>)}</ul>}
                      </>
                    )}
                    <div className="mt-4 flex gap-2">
                      <ActionButton action={setSurveyOpen.bind(null, sv.id, !sv.isOpen)} variant="outline">{sv.isOpen ? "Close survey" : "Reopen"}</ActionButton>
                      <ActionButton action={deleteSurvey.bind(null, sv.id)} variant="ghost" confirm="Delete this survey and its answers?" className="text-red-600 hover:bg-red-50">Delete</ActionButton>
                    </div>
                  </div>
                )}
              </Section>
            );
          })}
        </div>
      )}
    </>
  );
}
