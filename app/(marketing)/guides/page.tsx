import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Banknote, Briefcase, Building2, CalendarDays, MapPin, UserPlus, type LucideIcon } from "lucide-react";
import { Container, CtaBand, PageHero, textLink, textLinkOnDark, CtaRow } from "@/components/marketing/parts";
import { cn } from "@/lib/format";

export const metadata: Metadata = {
  title: "Guides",
  description: "Practical how-tos for NexHR: how a payroll month works, setting up geofenced attendance, designing leave policies, onboarding a new hire, hiring with the careers page and your company address.",
};

interface Guide { id: string; icon: LucideIcon; title: string; summary: string; steps: [string, string][] }
const GUIDES: Guide[] = [
  {
    id: "payroll-month", icon: Banknote, title: "How a payroll month works", summary: "From daily attendance to payslips, in six steps.",
    steps: [
      ["Attendance and leave build up", "Through the month your team checks in and takes approved leave. Each day is closed automatically, marking absences, leave, holidays and weekends."],
      ["A draft payroll is generated", "On the pay day you set, or whenever you choose, NexHR drafts a payroll run from attendance, leave, loans and one-off adjustments."],
      ["You review the draft", "Open any payslip to see how it was calculated. Add a bonus, arrears or a fine for the month, then regenerate the draft to pick up the changes."],
      ["You approve the run", "Approval locks the numbers so the payslips no longer change."],
      ["You mark it as paid", "Once salaries have been transferred, mark the run as paid."],
      ["Employees see their payslips", "Each employee can open their own payslip from their account."],
    ],
  },
  {
    id: "geofenced-attendance", icon: MapPin, title: "Setting up geofenced attendance", summary: "Make check-in count only at the workplace.",
    steps: [
      ["Open the geofencing settings", "Go to Settings, then Attendance and shifts, then Geofencing."],
      ["Turn geofencing on", "Until you turn it on, employees can check in from anywhere."],
      ["Set each office's location and radius", "Enter the location of every office and a radius in kilometres around it."],
      ["Choose who it applies to", "Apply the rule by role or by person. People you exempt, such as field staff, can check in from anywhere."],
      ["Your team checks in from a browser", "On a phone or a computer, check-in is accepted when the employee is inside the radius of their office."],
    ],
  },
  {
    id: "leave-policies", icon: CalendarDays, title: "Designing leave policies", summary: "Leave types, accrual, carry-forward and approvals.",
    steps: [
      ["Start from the leave types provided", "A new workspace already has annual, casual, sick, maternity, paternity and unpaid leave. Rename, change or add types to match your policy."],
      ["Choose yearly quota or monthly accrual", "Give the full quota at the start of the year, or add days each month. New joiners are pro-rated."],
      ["Set carry-forward and encashment", "Decide how many unused days move into the next year, and which types can be paid out."],
      ["Set the request rules", "Allow half days, require notice, and limit the number of consecutive days where needed."],
      ["Approvals follow the reporting line", "Requests go to the reporting manager, with HR as the fallback. Working days are counted automatically, skipping weekends and holidays."],
    ],
  },
  {
    id: "onboarding", icon: UserPlus, title: "Onboarding a new hire", summary: "What is created for you when you add an employee.",
    steps: [
      ["Add the employee", "Enter their personal and job details, department, designation and reporting manager."],
      ["A login is created", "The new employee gets their own sign-in for check-in, leave and payslips."],
      ["Leave balances are set up", "Balances are created for each leave type, pro-rated to the joining date."],
      ["A salary structure is attached", "Basic salary and allowances are recorded so the next payroll run includes them."],
      ["Checklist tasks are assigned", "The default onboarding checklist creates tasks for HR, the reporting manager and the new employee, each with a due date."],
    ],
  },
  {
    id: "careers-page", icon: Briefcase, title: "Hiring with the careers page", summary: "From a published job to a new employee record.",
    steps: [
      ["Create a job opening", "Set the department, branch and employment type, and write the description."],
      ["Publish it", "An open job appears on your company's public careers page."],
      ["Candidates apply", "Applicants submit their details and a resume from the careers page."],
      ["Move candidates through the pipeline", "Stages run from applied and screening to interview, offer and hired."],
      ["Interview and make an offer", "Schedule interviews, collect interviewer feedback and ratings, and record the offer with salary and joining date."],
      ["Hire and create the employee", "Hiring a candidate converts them into an employee record, so nothing is typed twice."],
    ],
  },
  {
    id: "company-address", icon: Building2, title: "Giving your company its own address", summary: "A workspace address and a sign-in page with your name on it.",
    steps: [
      ["Open the company settings", "Go to Settings, then Company, and find the workspace address."],
      ["Choose your workspace address", "Your company gets its own address, a subdomain based on your company name."],
      ["Add your branding", "Your sign-in page shows your company, so employees know they are in the right place."],
      ["Share the address with your team", "Everyone signs in at the same address, on a phone or a computer."],
    ],
  },
];
/** Guides shown on a navy band, for rhythm. */
const NAVY = new Set(["geofenced-attendance", "careers-page"]);

export default function GuidesPage() {
  return (
    <>
      <PageHero eyebrow="Guides" title="Practical guides to running HR on NexHR." text="Short, step-by-step explanations of how the main jobs are done in the product.">
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g) => (
            <li key={g.id} className="flex">
              <a href={`#${g.id}`} className="mk-lift mk-shadow group flex w-full items-start gap-4 rounded-2xl bg-white p-5 ring-1 ring-line/70 hover:ring-brand-200">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><g.icon className="h-5 w-5" aria-hidden /></span>
                <span className="min-w-0">
                  <span className="block font-display text-[16px] font-bold leading-snug tracking-tight text-ink group-hover:text-brand-700">{g.title}</span>
                  <span className="mt-1 block text-[14px] leading-snug text-muted">{g.summary}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <CtaRow className="mt-10" secondary={{ href: "/features", label: "See all features" }} />
      </PageHero>

      {GUIDES.map((g, i) => {
        const navy = NAVY.has(g.id);
        return (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className={cn("scroll-mt-20", navy ? "mk-dark mk-navy" : i % 2 ? "mk-wash-alt" : "mk-wash")}>
            <Container className="grid gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:gap-8">
              <div data-reveal className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
                <span className={cn("grid h-12 w-12 place-items-center rounded-2xl", navy ? "bg-white/10 text-brand-200" : "bg-brand-50 text-brand-600")}><g.icon className="h-[22px] w-[22px]" aria-hidden /></span>
                <p className={cn("mt-6 text-[12px] font-semibold uppercase tracking-[0.16em]", navy ? "text-brand-300" : "text-brand-600")}>Guide {i + 1} of {GUIDES.length}</p>
                <h2 id={`${g.id}-title`} className={cn("mt-3 font-display text-[clamp(1.625rem,3vw,2.25rem)] font-bold leading-[1.12] tracking-[-0.03em]", navy ? "text-white" : "text-ink")}>{g.title}</h2>
                <p className={cn("mt-3 text-[17px] leading-relaxed", navy ? "text-white/70" : "text-muted")}>{g.summary}</p>
                <Link href="/register" className={cn(navy ? textLinkOnDark : textLink, "mt-4")}>Try it free<ArrowRight className="h-4 w-4" aria-hidden /></Link>
              </div>
              <ol data-reveal className="lg:col-span-7 lg:col-start-6">
                {g.steps.map(([title, text], n) => (
                  <li key={title} className={cn("grid grid-cols-[2.75rem_1fr] gap-x-4 border-t py-5 first:border-t-0 first:pt-0", navy ? "border-white/10" : "border-line")}>
                    <span aria-hidden className={cn("grid h-9 w-9 place-items-center rounded-full font-display text-[14px] font-semibold tabular-nums", navy ? "bg-white/10 text-brand-200" : "bg-brand-50 text-brand-700")}>{n + 1}</span>
                    <div>
                      <h3 className={cn("font-display text-[18px] font-bold tracking-tight", navy ? "text-white" : "text-ink")}>{title}</h3>
                      <p className={cn("mt-1.5 text-[15px] leading-relaxed", navy ? "text-white/70" : "text-muted")}>{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Container>
          </section>
        );
      })}

      <CtaBand title="Follow the guides in your own workspace." text="Start a free 14-day trial with every module. No card is required." />
    </>
  );
}
