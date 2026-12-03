"use client";
import Link from "next/link";
import {
  ArrowRight, Banknote, BookOpen, BookA, Headset, BarChart3, Briefcase, Building2, CalendarDays, Calculator, Check, Clock, Coins, FileText, HandCoins, HelpCircle,
  Info, Laptop, LifeBuoy, Mail, RefreshCw, Scale, ShieldCheck, Target, Users, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/format";
import { useCurrency } from "./currency";
import { btnPrimary } from "./parts";
import type { PricingPlan } from "./plans";
import { DEMO_URL, INDUSTRIES, NEEDS } from "./solutions";

export type MenuId = "features" | "solutions" | "pricing" | "resources" | "about";
export const MENUS: { id: MenuId; label: string; href: string }[] = [
  { id: "features", label: "Features", href: "/features" },
  { id: "solutions", label: "Solutions", href: "/solutions" },
  { id: "pricing", label: "Pricing", href: "/pricing" },
  { id: "resources", label: "Resources", href: "/guides" },
  { id: "about", label: "About", href: "/about" },
];

/** Module groups shown in the Features panel. Every item is a section of /features. */
export const FEATURE_GROUPS: { icon: LucideIcon; title: string; href: string; text: string; items: string[] }[] = [
  { icon: Users, title: "People", href: "/features#core-hr", text: "One record per employee", items: ["Employee records", "Org chart", "Onboarding and offboarding"] },
  { icon: Clock, title: "Attendance", href: "/features#attendance", text: "Follows your policy", items: ["Web check-in with geofencing", "Shifts and holidays", "Corrections and overtime"] },
  { icon: CalendarDays, title: "Leave", href: "/features#leave", text: "Balances stay current", items: ["Leave types and balances", "Approvals and team calendar", "Manager approvals"] },
  { icon: Banknote, title: "Payroll", href: "/features#payroll", text: "Attendance to payslip", items: ["Salary structures", "Tax and deductions", "Payslips and bank sheet"] },
  { icon: Briefcase, title: "Recruitment", href: "/features#recruitment", text: "Opening to signed offer", items: ["Job openings and careers page", "Candidate pipeline", "Interviews and offers"] },
  { icon: Target, title: "Performance", href: "/features#performance", text: "Goals people complete", items: ["Goals with progress", "Review cycles"] },
  { icon: HandCoins, title: "Loans and expenses", href: "/features#loans-expenses", text: "Settled through payroll", items: ["Loans and advances", "Expense claims"] },
  { icon: Laptop, title: "Assets", href: "/features#assets", text: "Who holds what", items: ["Asset register", "Assign and return"] },
  { icon: FileText, title: "Documents and letters", href: "/features#documents", text: "Policies and templates", items: ["Policies with acknowledgement", "Letter templates"] },
  { icon: LifeBuoy, title: "Helpdesk", href: "/features#helpdesk", text: "One queue for questions", items: ["Tickets by category", "Assignment and comments"] },
];

const HIGHLIGHTS: { icon: LucideIcon; title: string; text: string; href: string }[] = [
  { icon: Building2, title: "Your own company address", text: "Each company gets its own subdomain and a branded sign-in page.", href: "/features" },
  { icon: RefreshCw, title: "Automation", text: "Scheduled jobs close attendance, roll over leave, draft payroll and send reminders.", href: "/features#reports" },
  { icon: BarChart3, title: "Reports and exports", text: "Headcount, attendance, leave and payroll reports for managers and admins.", href: "/features#reports" },
  { icon: Coins, title: "Multi-currency", text: "Every company runs payroll in the currency it chooses.", href: "/features#payroll" },
];
const TRUST = ["14-day free trial", "No card required", "Free guided setup"];

const PRICING_LINKS: { icon: LucideIcon; title: string; text: string; href: string }[] = [
  { icon: Scale, title: "Compare plans", text: "Plan by plan, line by line", href: "/pricing#compare-title" },
  { icon: Calculator, title: "Salary and tax calculator", text: "Income tax and take-home on a salary", href: "/#calculator" },
  { icon: HelpCircle, title: "Pricing questions", text: "Billing, limits and the trial", href: "/pricing#pricing-faq-title" },
];
export const ABOUT_LINKS: { icon: LucideIcon; title: string; text: string; href: string }[] = [
  { icon: Info, title: "About NexHR", text: "Why we built it and what guides us", href: "/about" },
  { icon: Mail, title: "Contact", text: "Send us a message", href: "/contact" },
  { icon: FileText, title: "Terms and Conditions", text: "The agreement for using NexHR", href: "/terms" },
  { icon: ShieldCheck, title: "Privacy Policy", text: "How we handle your data", href: "/privacy" },
];

/** Staggered entrance: `--i` is the item's position. */
const st = (i: number) => ({ "--i": i }) as React.CSSProperties;
const chip = "grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white";
const row = "group flex items-start gap-3.5 rounded-2xl p-3 transition-colors hover:bg-canvas focus-visible:bg-canvas";

function IconRow({ item, onNavigate, i }: { item: { icon: LucideIcon; title: string; text: string; href: string }; onNavigate: () => void; i: number }) {
  return (
    <Link href={item.href} onClick={onNavigate} className={cn(row, "mk-st")} style={st(i)}>
      <span className={chip}><item.icon className="h-[18px] w-[18px]" aria-hidden /></span>
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold text-ink group-hover:text-brand-700">{item.title}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-muted">{item.text}</span>
      </span>
    </Link>
  );
}

/** Full-width Features panel: module groups, highlight cards and a trial strip. */
export function FeaturesPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 pb-6 pt-5 sm:px-8">
      <div className="mk-st flex items-center justify-between gap-6 border-b border-line pb-4" style={st(0)}>
        <p className="font-display text-[17px] font-bold tracking-tight text-ink">One workspace for people, time and pay.</p>
        <Link href="/features" onClick={onNavigate} className="group inline-flex min-h-10 items-center gap-1.5 text-[14px] font-semibold text-brand-600 hover:text-brand-800">See all features<ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden /></Link>
      </div>

      <ul className="mt-4 grid grid-cols-5 gap-x-3 gap-y-4 xl:gap-x-5">
        {FEATURE_GROUPS.map((g, i) => (
          <li key={g.title} className="mk-st min-w-0" style={st(1 + (i % 5))}>
            <Link href={g.href} onClick={onNavigate} className="group flex min-h-[52px] items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-canvas">
              <span className={chip}><g.icon className="h-[18px] w-[18px]" aria-hidden /></span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold leading-tight text-ink group-hover:text-brand-700">{g.title}</span>
                <span className="mt-0.5 block text-[12px] leading-snug text-muted">{g.text}</span>
              </span>
            </Link>
            <ul className="mt-1.5 space-y-0.5 pl-[58px]">
              {g.items.map((it) => (
                <li key={it}><Link href={g.href} onClick={onNavigate} className="block rounded-md py-1 text-[13px] leading-snug text-muted transition-colors hover:text-brand-700">{it}</Link></li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <ul className="mt-5 grid grid-cols-4 gap-3 xl:gap-4">
        {HIGHLIGHTS.map((h, i) => (
          <li key={h.title} className="mk-st flex" style={st(4 + i)}>
            <Link href={h.href} onClick={onNavigate} className={cn("mk-lift group relative flex w-full flex-col overflow-hidden rounded-2xl border border-line p-4 hover:border-brand-200",
              i === 0 ? "bg-gradient-to-br from-brand-100 via-brand-50 to-white" : "bg-white")}>
              <span className="flex items-center gap-2.5 text-[14px] font-semibold text-ink group-hover:text-brand-700"><h.icon className="h-[18px] w-[18px] shrink-0 text-brand-600" aria-hidden />{h.title}</span>
              <span className="mt-1.5 text-[13px] leading-snug text-muted">{h.text}</span>
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-[.28] bg-brand-600 transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mk-st mt-5 flex items-center justify-between gap-6 rounded-2xl bg-canvas px-5 py-3" style={st(8)}>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[13px] font-medium text-ink">
          {TRUST.map((t) => <li key={t} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-white"><Check className="h-3 w-3" aria-hidden /></span>{t}</li>)}
        </ul>
        <Link href="/register" onClick={onNavigate} className={cn(btnPrimary, "h-10 shrink-0 px-5 text-[14px]")}>Start free trial<ArrowRight className="h-4 w-4" aria-hidden /></Link>
      </div>
    </div>
  );
}

/** Plans from the database in the visitor's currency. */
function PlanList({ plans, onNavigate, compact }: { plans: PricingPlan[]; onNavigate: () => void; compact?: boolean }) {
  const { format } = useCurrency();
  if (plans.length === 0) {
    return <Link href="/pricing" onClick={onNavigate} className={cn(row, "items-center")}><span className={chip}><Banknote className="h-[18px] w-[18px]" aria-hidden /></span><span className="text-[14px] font-semibold text-ink">See plans and prices</span></Link>;
  }
  return (
    <ul className={compact ? "" : "space-y-0.5"}>
      {plans.map((p, i) => (
        <li key={p.code} className="mk-st" style={st(1 + i)}>
          <Link href="/pricing" onClick={onNavigate} data-testid="menu-plan" className={cn("group flex min-h-11 items-center justify-between gap-4 rounded-xl transition-colors hover:bg-canvas", compact ? "py-2" : "px-3 py-2.5")}>
            <span className="min-w-0">
              <span className="block text-[14px] font-semibold text-ink group-hover:text-brand-700">{p.name}</span>
              <span className="block text-[12px] text-muted">Up to {new Intl.NumberFormat("en-US").format(p.maxEmployees)} employees</span>
            </span>
            <span className="shrink-0 text-right text-[14px] font-semibold tabular-nums text-ink">{p.priceMonthly > 0 ? format(p.priceMonthly) : "Free"}<span className="ml-1 text-[12px] font-normal text-muted">/ month</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Medium Pricing panel: plans, useful links and a trial card. */
export function PricingPanel({ plans, onNavigate }: { plans: PricingPlan[]; onNavigate: () => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,.95fr)] gap-6 p-5 xl:gap-8 xl:p-6">
      <div className="min-w-0">
        <p className="mk-st px-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600" style={st(0)}>Plans</p>
        <div className="mt-2"><PlanList plans={plans} onNavigate={onNavigate} /></div>
      </div>
      <div className="min-w-0 border-l border-line pl-4 xl:pl-6">
        <p className="mk-st px-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600" style={st(0)}>Explore</p>
        <div className="mt-2">{PRICING_LINKS.map((l, i) => <IconRow key={l.title} item={l} onNavigate={onNavigate} i={2 + i} />)}</div>
      </div>
      <div className="mk-st mk-dark mk-navy flex min-w-0 flex-col overflow-hidden rounded-2xl p-5" style={st(3)}>
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-300">Free trial</p>
        <p className="mt-3 font-display text-[20px] font-bold leading-tight tracking-tight text-white">Try every module free for 14 days</p>
        <p className="mt-2 text-[13px] leading-relaxed text-white/70">No card required. Your data stays when you choose a plan.</p>
        <Link href="/register" onClick={onNavigate} className="mk-cta-glow mt-auto inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-brand-500">Start free trial<ArrowRight className="h-4 w-4" aria-hidden /></Link>
      </div>
    </div>
  );
}

/** Solutions panel: industries, team needs and a demo card with a small product visual. */
export function SolutionsPanel({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.05fr)] gap-5 p-5 xl:gap-7 xl:p-6">
      <div className="min-w-0">
        <p className="mk-st px-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600" style={st(0)}>By industry</p>
        <div className="mt-2 grid grid-cols-2 gap-x-2">
          {INDUSTRIES.map((s, i) => <IconRow key={s.id} item={{ icon: s.icon, title: s.name, text: s.line, href: `/solutions#${s.id}` }} onNavigate={onNavigate} i={1 + Math.floor(i / 2)} />)}
        </div>
        <Link href="/solutions" onClick={onNavigate} className="mk-st group ml-3 mt-2 inline-flex min-h-10 items-center gap-1.5 text-[14px] font-semibold text-brand-600 hover:text-brand-800" style={st(5)}>All industries<ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden /></Link>
      </div>
      <div className="min-w-0 border-l border-line pl-3 xl:pl-5">
        <p className="mk-st px-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600" style={st(0)}>By need</p>
        <div className="mt-2">{NEEDS.map((s, i) => <IconRow key={s.id} item={{ icon: s.icon, title: s.name, text: s.line, href: `/solutions#${s.id}` }} onNavigate={onNavigate} i={2 + i} />)}</div>
      </div>
      <div className="mk-st mk-dark mk-navy flex min-w-0 flex-col overflow-hidden rounded-2xl p-5" style={st(3)}>
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-300">Find your fit</p>
        <p className="mt-3 font-display text-[19px] font-bold leading-tight tracking-tight text-white">See how teams like yours run HR on NexHR</p>
        <div aria-hidden className="mt-4 rounded-xl border border-white/10 bg-white/[0.06] p-3">
          <div className="flex items-end gap-2">
            {[52, 70, 46, 84, 64, 92].map((h, i) => <span key={i} className="flex h-12 flex-1 items-end"><span className={cn("w-full rounded-sm", i === 5 ? "bg-white" : "bg-brand-400/80")} style={{ height: `${h}%` }} /></span>)}
          </div>
          <p className="mt-2 flex items-center justify-between text-[12px] text-white/65"><span>Attendance this week</span><span className="font-semibold text-white">94%</span></p>
        </div>
        <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className="mk-cta-glow mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-brand-500">Book a demo<ArrowRight className="h-4 w-4" aria-hidden /></a>
      </div>
    </div>
  );
}

const LEARN_LINKS: { icon: LucideIcon; title: string; text: string; href: string }[] = [
  { icon: BookOpen, title: "Guides", text: "Practical how-tos for the product", href: "/guides" },
  { icon: BookA, title: "HR glossary", text: "Plain definitions of HR and payroll terms", href: "/glossary" },
  { icon: Calculator, title: "Salary and tax calculator", text: "Income tax and take-home on a salary", href: "/#calculator" },
];
const HELP_LINKS: { icon: LucideIcon; title: string; text: string; href: string }[] = [
  { icon: HelpCircle, title: "Pricing questions", text: "Billing, limits and the trial", href: "/pricing#pricing-faq-title" },
  { icon: Headset, title: "Contact support", text: "We reply to every message", href: "/contact" },
];
const PAYROLL_STEPS = ["Attendance and leave", "Draft payroll", "Review and approve", "Paid, with payslips"];

/** Resources panel: guides, glossary and help, with one featured guide. */
export function ResourcesPanel({ onNavigate }: { onNavigate: () => void }) {
  const head = "mk-st px-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600";
  return (
    <div className="p-5 xl:p-6">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)] gap-5 xl:gap-7">
        <div className="min-w-0">
          <p className={head} style={st(0)}>Learn</p>
          <div className="mt-2">{LEARN_LINKS.map((l, i) => <IconRow key={l.title} item={l} onNavigate={onNavigate} i={1 + i} />)}</div>
        </div>
        <div className="min-w-0 border-l border-line pl-3 xl:pl-5">
          <p className={head} style={st(0)}>Help</p>
          <div className="mt-2">{HELP_LINKS.map((l, i) => <IconRow key={l.title} item={l} onNavigate={onNavigate} i={2 + i} />)}</div>
        </div>
        <Link href="/guides#payroll-month" onClick={onNavigate} className="mk-st mk-lift group flex min-w-0 flex-col rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-100 via-brand-50 to-white p-5" style={st(3)}>
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600">Featured guide</p>
          <p className="mt-2 font-display text-[18px] font-bold leading-tight tracking-tight text-ink group-hover:text-brand-700">How a payroll month works in NexHR</p>
          <ol aria-hidden className="mt-4 space-y-2">
            {PAYROLL_STEPS.map((t, i) => (
              <li key={t} className="flex items-center gap-2.5 text-[13px] text-ink"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-600 text-[11px] font-semibold text-white">{i + 1}</span>{t}</li>
            ))}
          </ol>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[14px] font-semibold text-brand-600">Read the guide<ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden /></span>
        </Link>
      </div>
      <div className="mk-st mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl bg-canvas px-5 py-3" style={st(5)}>
        <ul className="flex flex-wrap items-center gap-x-5 text-[13px] font-medium">
          {[["All guides", "/guides"], ["HR glossary", "/glossary"], ["Calculator", "/#calculator"]].map(([t, h]) => <li key={t}><Link href={h} onClick={onNavigate} className="inline-flex min-h-10 items-center text-ink hover:text-brand-700">{t}</Link></li>)}
        </ul>
        <div className="flex items-center gap-2">
          <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-white px-4 text-[14px] font-semibold text-ink transition-colors hover:border-brand-300">Book a demo</a>
          <Link href="/contact" onClick={onNavigate} className={cn(btnPrimary, "h-10 px-4 text-[14px]")}>Contact sales</Link>
        </div>
      </div>
    </div>
  );
}

/** Small About panel. */
export function AboutPanel({ onNavigate }: { onNavigate: () => void }) {
  return <div className="p-3">{ABOUT_LINKS.map((l, i) => <IconRow key={l.title} item={l} onNavigate={onNavigate} i={i} />)}</div>;
}

const mobileLink = "flex min-h-11 items-center justify-between gap-4 rounded-lg px-3 text-[15px] text-ink transition-colors hover:bg-canvas";

/** The same links as the desktop panels, as a compact list for the mobile accordions. */
export function MobileMenuLinks({ id, plans, onNavigate }: { id: MenuId; plans: PricingPlan[]; onNavigate: () => void }) {
  if (id === "features") {
    return (
      <ul>
        <li><Link href="/features" onClick={onNavigate} className={cn(mobileLink, "font-semibold text-brand-700")}>See all features<ArrowRight className="h-4 w-4" aria-hidden /></Link></li>
        {FEATURE_GROUPS.map((g) => (
          <li key={g.title}><Link href={g.href} onClick={onNavigate} className={cn(mobileLink, "justify-start gap-3")}><g.icon className="h-[18px] w-[18px] shrink-0 text-brand-600" aria-hidden />{g.title}</Link></li>
        ))}
      </ul>
    );
  }
  if (id === "solutions") {
    return (
      <ul>
        <li><Link href="/solutions" onClick={onNavigate} className={cn(mobileLink, "font-semibold text-brand-700")}>All industries<ArrowRight className="h-4 w-4" aria-hidden /></Link></li>
        {[...INDUSTRIES, ...NEEDS].map((g) => (
          <li key={g.id}><Link href={`/solutions#${g.id}`} onClick={onNavigate} className={cn(mobileLink, "justify-start gap-3")}><g.icon className="h-[18px] w-[18px] shrink-0 text-brand-600" aria-hidden />{g.name}</Link></li>
        ))}
      </ul>
    );
  }
  if (id === "resources") {
    return (
      <ul>
        {[...LEARN_LINKS, ...HELP_LINKS].map((l) => <li key={l.title}><Link href={l.href} onClick={onNavigate} className={cn(mobileLink, "justify-start gap-3")}><l.icon className="h-[18px] w-[18px] shrink-0 text-brand-600" aria-hidden />{l.title}</Link></li>)}
      </ul>
    );
  }
  if (id === "pricing") {
    return (
      <div>
        <div className="px-3"><PlanList plans={plans} onNavigate={onNavigate} compact /></div>
        <ul className="mt-1 border-t border-line pt-1">
          {PRICING_LINKS.map((l) => <li key={l.title}><Link href={l.href} onClick={onNavigate} className={cn(mobileLink, "justify-start gap-3")}><l.icon className="h-[18px] w-[18px] shrink-0 text-brand-600" aria-hidden />{l.title}</Link></li>)}
        </ul>
      </div>
    );
  }
  return (
    <ul>
      {ABOUT_LINKS.map((l) => <li key={l.title}><Link href={l.href} onClick={onNavigate} className={cn(mobileLink, "justify-start gap-3")}><l.icon className="h-[18px] w-[18px] shrink-0 text-brand-600" aria-hidden />{l.title}</Link></li>)}
    </ul>
  );
}
