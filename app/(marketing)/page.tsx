import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Bento } from "@/components/marketing/Bento";
import { AUTOMATIONS, FAQS } from "@/components/marketing/content";
import { HeroComposition } from "@/components/marketing/HeroComposition";
import { Counter } from "@/components/marketing/motion";
import { Container, CtaBand, Faq, PrimaryCta, SecondaryCta, SectionHeading, textLink, textLinkOnDark } from "@/components/marketing/parts";
import { PricingCards } from "@/components/marketing/PricingCards";
import { ProductTour } from "@/components/marketing/ProductTour";
import { TaxCalculator } from "@/components/marketing/TaxCalculator";
import { PK_TAX_SLABS } from "@/lib/company-setup";
import { getPublicPlans } from "@/lib/platform/public-plans";

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "NexHR — HR, attendance and payroll software for Pakistani companies" },
  description: "NexHR brings employee records, geofenced attendance, leave, PKR payroll with tax slabs, EOBI and provident fund, recruitment and performance into one workspace. Free for 14 days.",
};

const FACTS = [
  { value: 12, suffix: "", label: "modules sharing one employee record" },
  { value: 4, suffix: "", label: "roles: owner, HR admin, manager, employee" },
  { value: 14, suffix: " days", label: "free trial, no card required" },
  { value: 6, suffix: "", label: "salaried income-tax slabs set up in every new workspace" },
];
const STEPS = [
  { title: "Create your workspace", text: "Sign up with your company name and work e-mail. Leave types, salary components, tax slabs and checklists are set up for you." },
  { title: "Add your people and policies", text: "Add employees, branches and shifts, then adjust weekends, grace minutes, leave quotas and payroll rules to match how you work." },
  { title: "Run your month", text: "Your team checks in and applies for leave, managers approve, and payroll is drafted from the real attendance for you to review and pay." },
];
const WHEN = ["Every evening", "Every month", "On your pay day", "As it happens"];
const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;
const pad = "py-20 sm:py-28 lg:py-36";
const lead = "text-[17px] leading-relaxed text-muted";

export default async function HomePage() {
  const plans = await getPublicPlans();
  return (
    <>
      {/* Hero: navy, with the product showcase rising out of it into the next section on wide screens */}
      <section className="mk-dark relative">
        <div aria-hidden className="absolute inset-0 overflow-hidden">
          <div className="mk-hero-bg absolute inset-0" />
          <div className="mk-grid-dark absolute inset-0" />
          <div className="mk-arcs absolute inset-x-0 bottom-0 h-[70%]" />
        </div>
        <Container className="relative pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pb-0 lg:pt-44">
          <div className="mx-auto max-w-5xl text-center">
            <p data-reveal className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.16em] text-white/80">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand-300" />HR and payroll for Pakistan
            </p>
            <h1 data-reveal style={d(80)} className="mt-7 font-display text-[clamp(2.75rem,7.6vw,6rem)] font-light leading-[1] tracking-[-0.045em] text-white">
              People, time and pay, <span className="font-semibold text-brand-200">in perfect order.</span>
            </h1>
            <p data-reveal style={d(160)} className="mx-auto mt-7 max-w-2xl text-[17px] leading-relaxed text-white/70 sm:text-lg">
              NexHR keeps employee records, geofenced attendance, leave and PKR payroll in one workspace, so the month closes from real data instead of spreadsheets.
            </p>
            <div data-reveal style={d(240)} className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Link href="/register" className="mk-cta-glow inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-600 px-7 text-[15px] font-semibold text-white transition-colors hover:bg-brand-500">Start free trial<ArrowRight className="h-4 w-4" aria-hidden /></Link>
              <Link href="#tour" className="inline-flex h-12 items-center justify-center rounded-lg border border-white/20 px-7 text-[15px] font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/[0.06]">Take the product tour</Link>
            </div>
            <ul data-reveal style={d(320)} className="mx-auto mt-10 grid max-w-3xl gap-y-2 text-[13px] text-white/70 sm:grid-cols-3 sm:divide-x sm:divide-white/15">
              {["14-day free trial", "No card required", "Tax slabs, EOBI and PF built in"].map((t) => (
                <li key={t} className="flex items-center justify-center gap-2 sm:px-4"><Check className="h-4 w-4 shrink-0 text-brand-300" aria-hidden />{t}</li>
              ))}
            </ul>
          </div>
          <div data-reveal style={d(200)} className="relative z-10 mt-14 sm:mt-16 lg:-mb-40 lg:mt-20"><HeroComposition /></div>
        </Container>
      </section>

      {/* How it works and facts */}
      <section aria-labelledby="how-title" className="mk-wash">
        <Container className={`${pad} lg:pt-64`}>
          <div data-reveal><SectionHeading eyebrow="How it works" id="how-title" title="From sign-up to payroll in three steps" text="A new workspace arrives set up. Change what does not fit, add your people and start the same afternoon." /></div>
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8 lg:mt-20 lg:gap-14">
            {STEPS.map((s, i) => (
              <li key={s.title} data-reveal style={d(i * 110)}>
                <span aria-hidden className="font-display text-[64px] font-light leading-none tracking-[-0.04em] text-brand-600 tabular-nums">0{i + 1}</span>
                <div aria-hidden className="mk-hair mt-6" />
                <h3 className="mt-6 font-display text-[21px] font-bold tracking-tight text-ink"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 lg:mt-24 lg:grid-cols-4 lg:gap-x-14">
            {FACTS.map((f, i) => (
              <div key={f.label} data-reveal style={d(i * 80)} className="flex flex-col-reverse justify-end">
                <dt className="mt-3 max-w-[14rem] text-[14px] leading-snug text-muted">{f.label}</dt>
                <dd className="font-display text-[44px] font-light leading-none tracking-[-0.04em] text-ink sm:text-[64px]"><Counter value={f.value} suffix={f.suffix} /></dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Modules */}
      <section aria-labelledby="modules-title" className="mk-wash-alt">
        <Container className={pad}>
          <div data-reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
            <SectionHeading className="lg:col-span-7" eyebrow="Modules" id="modules-title" title="Twelve modules, one employee record" />
            <p className={`${lead} lg:col-span-5`}>No add-ons to stitch together. Attendance feeds leave, leave feeds payroll.</p>
          </div>
          <div className="mt-12 lg:mt-16"><Bento /></div>
        </Container>
      </section>

      {/* Product tour */}
      <section id="tour" aria-labelledby="tour-title" className="mk-dark mk-navy scroll-mt-16">
        <Container className={pad}>
          <div data-reveal><SectionHeading onDark eyebrow="Product tour" id="tour-title" title="How a working month comes together" text="Six areas your team will use every week, shown with sample data." /></div>
          <div data-reveal className="mt-10 lg:mt-14"><ProductTour /></div>
        </Container>
      </section>

      {/* Salary and tax calculator */}
      <section id="calculator" aria-labelledby="calc-title" className="mk-wash scroll-mt-16">
        <Container className={pad}>
          <div data-reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
            <SectionHeading className="lg:col-span-7" eyebrow="Salary and tax calculator" id="calc-title" title="Check the payroll arithmetic yourself" />
            <p className={`${lead} lg:col-span-5`}>Enter a monthly gross salary. It runs on the same slab calculation NexHR uses for a payroll run.</p>
          </div>
          <div data-reveal className="mt-12 lg:mt-16"><TaxCalculator slabs={PK_TAX_SLABS} /></div>
        </Container>
      </section>

      {/* Automation timeline */}
      <section aria-labelledby="auto-title" className="mk-dark mk-navy-left">
        <Container className={`grid gap-12 lg:grid-cols-12 lg:gap-8 ${pad}`}>
          <div data-reveal className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <SectionHeading onDark eyebrow="Automation" id="auto-title" title="The routine work runs on a schedule" text="Scheduled jobs run for your workspace every day. See each one, and run it yourself from Settings." />
            <Link href="/features#reports" className={`${textLinkOnDark} mt-4`}>More about reports and automation<ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          <ol className="relative lg:col-span-7 lg:col-start-6">
            <span aria-hidden className="absolute bottom-10 left-[7px] top-4 w-px bg-white/10" />
            <span aria-hidden data-reveal className="mk-line absolute bottom-10 left-[7px] top-4 w-px bg-gradient-to-b from-brand-300 via-brand-400 to-brand-500/0" />
            {AUTOMATIONS.map((a, i) => (
              <li key={a.title} data-reveal style={d(i * 120)} className="relative pb-5 pl-10 last:pb-0 sm:pl-14">
                <span aria-hidden className="mk-dot absolute left-0 top-8 grid h-[15px] w-[15px] place-items-center rounded-full border border-brand-300/70 bg-noir-950" style={{ animationDelay: `${i * 400}ms` }}><span className="h-[5px] w-[5px] rounded-full bg-brand-300" /></span>
                <div className="mk-glass-dark rounded-3xl p-6 hover:-translate-y-0.5 sm:p-8">
                  <p className="inline-flex rounded-full bg-brand-500/20 px-3 py-1 text-[12px] font-semibold text-brand-200 ring-1 ring-brand-300/30">{WHEN[i % WHEN.length]}</p>
                  <h3 className="mt-4 font-display text-[22px] font-bold tracking-tight text-white">{a.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/70">{a.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Pricing */}
      <section aria-labelledby="pricing-title" className="mk-wash-alt">
        <Container className={pad}>
          <div data-reveal><SectionHeading eyebrow="Pricing" id="pricing-title" title="Plans sized by your headcount" text="Every plan starts with a 14-day free trial." /></div>
          <div data-reveal className="mt-10 lg:mt-12">
            {plans.length === 0 ? <PlansPending /> : (
              <>
                <PricingCards plans={plans} compact />
                <Link href="/pricing" className={`${textLink} mt-8`}>Compare plans feature by feature<ArrowRight className="h-4 w-4" aria-hidden /></Link>
              </>
            )}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="bg-white">
        <Container className={`grid gap-10 lg:grid-cols-12 lg:gap-8 ${pad}`}>
          <div data-reveal className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <SectionHeading eyebrow="Questions" id="faq-title" title="Asked before signing up" text="Something else on your mind? We answer every message by e-mail." />
            <SecondaryCta href="/contact" className="mt-6">Contact us</SecondaryCta>
          </div>
          <div data-reveal className="lg:col-span-7 lg:col-start-6"><Faq items={FAQS} /></div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}

function PlansPending() {
  return (
    <div className="mk-shadow max-w-xl rounded-3xl bg-white p-6 ring-1 ring-line/70 sm:p-10">
      <h3 className="font-display text-[22px] font-bold tracking-tight text-ink">Plans are being finalised</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">Start your free trial today, or contact us and we will share pricing for your team size.</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row"><PrimaryCta /><SecondaryCta href="/contact">Contact us</SecondaryCta></div>
    </div>
  );
}
