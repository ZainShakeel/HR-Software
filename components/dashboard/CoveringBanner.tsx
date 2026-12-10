import Link from "next/link";
import { UserCheck } from "lucide-react";
import { db } from "@/lib/db";
import type { Session } from "@/lib/session";
import { fmtDate, today } from "@/lib/dates";
import { fullName } from "@/lib/format";

/** Shown on the dashboard of someone who is currently approving for a colleague who is away. */
export async function CoveringBanner({ s }: { s: Session }) {
  if (!s.employeeId) return null;
  const day = today(s.company.timezone);
  const rows = await db.approvalDelegate.findMany({
    where: { companyId: s.companyId, toEmployeeId: s.employeeId, startDate: { lte: day }, endDate: { gte: day } },
    include: { fromEmployee: { select: { firstName: true, lastName: true } } },
  });
  if (rows.length === 0) return null;
  return (
    <div role="status" className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900">
      <UserCheck className="h-5 w-5 shrink-0 text-brand-600" aria-hidden />
      <span className="min-w-0 flex-1">You are approving for {rows.map((r) => `${fullName(r.fromEmployee)}'s team (until ${fmtDate(r.endDate)})`).join(" and ")}.</span>
      <Link href="/leave?tab=team" className="font-semibold text-brand-700 hover:underline">Open approvals</Link>
    </div>
  );
}
