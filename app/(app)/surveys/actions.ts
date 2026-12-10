"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, optStr, reqStr, UserError, type ActionResult } from "@/lib/action";
import { requireSession } from "@/lib/session";
import { assertAdmin } from "@/lib/permissions";
import { audit, notifyEmployees } from "@/lib/notify";

export async function createSurvey(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const title = reqStr(fd, "title", "Title").slice(0, 100);
    const question = reqStr(fd, "question", "Question").slice(0, 200);
    const sv = await db.survey.create({ data: { companyId: s.companyId, title, question, createdBy: s.name } });
    const staff = await db.employee.findMany({ where: { companyId: s.companyId, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] } }, select: { id: true } });
    await notifyEmployees(staff.map((e) => e.id), { title: `New survey: ${title}`, body: "It takes a minute and your answer is anonymous.", link: "/surveys", type: "ACTION" });
    await audit(s, "CREATE", "Survey", sv.id, `Started survey "${title}"`);
    revalidatePath("/surveys");
    return "Survey sent to everyone";
  });
}

export async function answerSurvey(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    if (!s.employeeId) throw new UserError("Only employees can answer surveys.");
    const sv = await db.survey.findFirst({ where: { id: String(fd.get("surveyId") ?? ""), companyId: s.companyId, isOpen: true } });
    if (!sv) throw new UserError("This survey is closed.");
    const score = Number(fd.get("score"));
    if (!Number.isInteger(score) || score < 0 || score > 10) throw new UserError("Pick a score from 0 to 10.");
    const comment = optStr(fd, "comment")?.slice(0, 500) ?? null;
    try {
      await db.$transaction([
        db.surveyVoter.create({ data: { surveyId: sv.id, employeeId: s.employeeId } }),
        db.surveyAnswer.create({ data: { surveyId: sv.id, score, comment } }),
      ]);
    } catch { throw new UserError("You have already answered this survey."); }
    revalidatePath("/surveys");
    return "Thank you. Your answer is anonymous.";
  });
}

export async function setSurveyOpen(id: string, isOpen: boolean): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const r = await db.survey.updateMany({ where: { id, companyId: s.companyId }, data: { isOpen } });
    if (!r.count) throw new UserError("Survey not found.");
    revalidatePath("/surveys");
    return isOpen ? "Survey reopened" : "Survey closed";
  });
}

export async function deleteSurvey(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    await db.survey.deleteMany({ where: { id, companyId: s.companyId } });
    await audit(s, "DELETE", "Survey", id, "Deleted a survey");
    revalidatePath("/surveys");
    return "Survey deleted";
  });
}
