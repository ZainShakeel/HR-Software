import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Globe } from "lucide-react";
import { Bento } from "@/components/marketing/Bento";
import { AUTOMATIONS, FAQS } from "@/components/marketing/content";
import { HeroComposition } from "@/components/marketing/HeroComposition";
import { HeroVideo } from "@/components/marketing/HeroVideo";
import { Counter } from "@/components/marketing/motion";
import { Container, CtaBand, Faq, PrimaryCta, SecondaryCta, SectionHeading, textLink, textLinkOnDark } from "@/components/marketing/parts";
import { PricingCards } from "@/components/marketing/PricingCards";
import { ProductTour } from "@/components/marketing/ProductTour";
import { Reviews } from "@/components/marketing/Reviews";
import { TaxCalculator } from "@/components/marketing/TaxCalculator";
import { getPlanDiscount, getPublicPlans } from "@/lib/platform/public-plans";

// Rendered per request: plans (and reviews) come from the database, which is not reachable while the site is being built.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "NexHR — HR, attendance and payroll software for growing teams" },
  description: "NexHR brings employee records, geofenced attendance, leave, multi-currency payroll with configurable tax slabs and deductions, recruitment and performance into one workspace. Free for 14 days.",
};

const FACTS = [
  { value: 12, suffix: "", label: "modules sharing one employee record" },
  { value: 4, suffix: "", label: "roles: owner, HR admin, manager, employee" },
  { value: 14, suffix: " days", label: "free trial, no card required" },
  { value: 6, suffix: "", label: "leave types set up in every new workspace" },
];
const STEPS = [
  { title: "Create your workspace", text: "Sign up with your company name and work e-mail. Choose your country and currency. Leave types, salary components and checklists are set up for you." },
  { title: "Add your people and policies", text: "Add employees, branches and shifts, then adjust weekends, grace minutes, leave quotas and payroll rules to match how you work." },
  { title: "Run your month", text: "Your team checks in and applies for leave, managers approve, and payroll is drafted from the real attendance for you to review and pay." },
];
const WHEN = ["Every evening", "Every month", "On your pay day", "As it happens"];
const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;
const pad = "py-20 sm:py-28 lg:py-36";
const lead = "text-[17px] leading-relaxed text-muted";

export default async function HomePage() {
  const [plans, discount] = await Promise.all([getPublicPlans(), getPlanDiscount()]);
  return (
    <>
      {/* Hero: navy, with the product showcase rising out of it into the next section on wide screens */}
      <section className="mk-dark relative">
        <div aria-hidden className="absolute inset-0 overflow-hidden">
          <div className="mk-hero-bg absolute inset-0" />
          {/* First frame of the footage, so the hero looks right before (and without) the video */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <picture>
            <source media="(max-width: 767px)" srcSet="/hero/poster-sm.webp" />
            <img src="/hero/poster.webp" alt="" width={960} height={540} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          </picture>
          <div className="absolute inset-0 bg-noir-950/70" />
          <div className="absolute inset-0 bg-gradient-to-b from-noir-950/50 via-transparent to-noir-900" />
          <HeroVideo />
          <div className="mk-grid-dark absolute inset-0 opacity-60" />
          <div className="mk-arcs absolute inset-x-0 bottom-0 top-[30%]" />
        </div>
        <Container className="relative pb-16 pt-28 sm:pb-24 sm:pt-36 lg:pb-0 lg:pt-44">
          <div className="mx-auto max-w-5xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-[12px] font-medium uppercase tracking-[0.16em] text-white/80">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand-300" />HR and payroll for growing teams
            </p>
            <h1 className="mt-7 font-display text-[clamp(2.75rem,7.6vw,6rem)] font-light leading-[1] tracking-[-0.045em] text-white">
              People, time and pay, <span className="font-semibold text-brand-200">in perfect order.</span>
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-[17px] leading-relaxed text-white/70 sm:text-lg">
              NexHR keeps employee records, geofenced attendance, leave and payroll in one workspace, so the month closes from real data instead of spreadsheets.
            </p>
            <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Link href="/register" className="mk-cta-glow inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-600 px-7 text-[15px] font-semibold text-white transition-colors hover:bg-brand-500">Start free trial<ArrowRight className="h-4 w-4" aria-hidden /></Link>
              <Link href="/features" className="inline-flex h-12 items-center justify-center rounded-lg border border-white/20 px-7 text-[15px] font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/[0.06] md:hidden">See all features</Link>
              <Link href="#tour" className="hidden md:inline-flex h-12 items-center justify-center rounded-lg border border-white/20 px-7 text-[15px] font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/[0.06]">Take the product tour</Link>
            </div>
            <ul className="mx-auto mt-10 grid max-w-3xl gap-y-2 text-[13px] text-white/70 sm:grid-cols-[auto_auto_auto] sm:justify-center sm:divide-x sm:divide-white/15">
              {["14-day free trial", "No card required", "Configurable tax and deductions"].map((t) => (
                <li key={t} className="flex items-center justify-center gap-2 sm:whitespace-nowrap sm:px-6 lg:px-9"><Check className="h-4 w-4 shrink-0 text-brand-300" aria-hidden />{t}</li>
              ))}
            </ul>
          </div>
          <div className="relative z-10 mt-14 sm:mt-16 lg:-mb-40 lg:mt-14"><HeroComposition /></div>
        </Container>
      </section>

      {/* How it works and facts */}
      <section aria-labelledby="how-title" className="mk-wash">
        <Container className={`${pad} lg:pt-64`}>
          <div data-reveal className="mx-auto max-w-2xl text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600">How it works</p>
            <h2 id="how-title" className="mt-4 font-display text-[34px] font-bold leading-[1.1] tracking-tight text-ink sm:text-[46px]">Live in an afternoon, <span className="text-brand-600">not a quarter</span></h2>
            <p className={`mt-5 ${lead}`}>A new workspace arrives already set up. Change what does not fit, add your people and run your first month.</p>
          </div>

          <ol className="relative mt-14 grid gap-6 lg:mt-20 lg:grid-cols-3 lg:gap-7">
            {/* connector running behind the three cards on desktop */}
            <div aria-hidden className="pointer-events-none absolute left-[16%] right-[16%] top-[246px] hidden border-t border-dashed border-brand-300 lg:block" />
            {STEPS.map((s, i) => (
              <li key={s.title} data-reveal style={d(i * 120)} className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-[0_1px_2px_rgb(21_26_51/0.04),0_18px_40px_-24px_rgb(21_26_51/0.25)] transition-transform duration-300 hover:-translate-y-1">
                {/* mini product visual */}
                <div aria-hidden className="relative h-[222px] overflow-hidden bg-gradient-to-b from-brand-50 to-white px-6 pt-6">
                  {i === 0 && (
                    <div className="mx-auto max-w-[260px] rounded-2xl border border-line bg-white p-4 shadow-sm">
                      <div className="text-[11px] font-medium text-muted">Company name</div>
                      <div className="mt-1 flex h-8 items-center rounded-lg border border-line px-2.5 text-[13px] font-medium text-ink">Sample Co.<span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-brand-600" /></div>
                      <div className="mt-3 flex gap-2">
                        <span className="flex h-8 flex-1 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[12px] text-ink"><Globe className="h-3.5 w-3.5 text-brand-600" />Country</span>
                        <span className="flex h-8 items-center rounded-lg border border-brand-200 bg-brand-50 px-2.5 text-[12px] font-semibold text-brand-700">USD</span>
                      </div>
                      <div className="mt-3 flex h-8 items-center justify-center rounded-lg bg-brand-600 text-[12px] font-semibold text-white">Create workspace</div>
                    </div>
                  )}
                  {i === 1 && (
                    <div className="mx-auto max-w-[260px] space-y-2">
                      {[["AK", "Finance Manager", "9 to 6"], ["BR", "Sales Executive", "9 to 6"], ["SM", "Support Associate", "2 to 11"]].map(([ini, role, shift], k) => (
                        <div key={ini} className="flex items-center gap-3 rounded-xl border border-line bg-white px-3 py-2 shadow-sm" style={{ marginLeft: k * 10 }}>
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-700">{ini}</span>
                          <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-ink">{role}</span>
                          <span className="shrink-0 rounded-full bg-canvas px-2 py-0.5 text-[10px] font-medium text-muted">{shift}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {i === 2 && (
                    <div className="mx-auto max-w-[260px] rounded-2xl bg-noir-900 p-4 text-white shadow-lg">
                      <div className="flex items-center justify-between text-[11px] text-white/60"><span>This month</span><span className="rounded-full bg-brand-500/25 px-2 py-0.5 font-semibold text-brand-200">Draft ready</span></div>
                      <ul className="mt-3 space-y-2 text-[12px]">
                        {["Attendance closed", "Leave and overtime applied", "Tax and deductions calculated"].map((t) => (
                          <li key={t} className="flex items-center gap-2 text-white/85"><span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-500"><Check className="h-2.5 w-2.5" strokeWidth={3.5} /></span>{t}</li>
                        ))}
                      </ul>
                      <div className="mt-3 flex h-8 items-center justify-center rounded-lg bg-white text-[12px] font-semibold text-noir-900">Review and approve</div>
                    </div>
                  )}
                </div>
                {/* step marker sits on the seam between the visual and the copy */}
                <div className="relative z-10 -mt-5 ml-6 grid h-11 w-11 place-items-center rounded-full border-4 border-white bg-brand-600 font-display text-[15px] font-bold text-white shadow-md">{i + 1}</div>
                <div className="flex flex-1 flex-col px-6 pb-7 pt-4">
                  <h3 className="font-display text-[20px] font-bold tracking-tight text-ink"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <dl data-reveal className="mk-dark mt-10 grid grid-cols-2 overflow-hidden rounded-3xl bg-noir-900 lg:mt-14 lg:grid-cols-4">
            {FACTS.map((f, i) => (
              <div key={f.label} className={`flex flex-col-reverse justify-end px-6 py-8 sm:px-8 sm:py-10 ${i % 2 ? "border-l border-white/10" : ""} ${i > 1 ? "border-t border-white/10 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:border-white/10" : ""}`}>
                <dt className="mt-2 text-[13.5px] leading-snug text-white/60">{f.label}</dt>
                <dd className="font-display text-[40px] font-semibold leading-none tracking-tight text-white sm:text-[52px]"><Counter value={f.value} suffix={f.suffix} /></dd>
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
          <Link href="/features" className={`${textLink} mt-8 md:hidden`}>See all twelve modules<ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </Container>
      </section>

      {/* Product tour */}
      <section id="tour" aria-labelledby="tour-title" className="mk-dark mk-navy hidden scroll-mt-16 md:block">
        <Container className={pad}>
          <div data-reveal><SectionHeading onDark eyebrow="Product tour" id="tour-title" title="How a working month comes together" text="Six areas your team will use every week, shown with sample data." /></div>
          <div data-reveal className="mt-10 lg:mt-14"><ProductTour /></div>
        </Container>
      </section>

      {/* Salary and tax calculator */}
      <section id="calculator" aria-labelledby="calc-title" className="mk-wash hidden scroll-mt-16 md:block">
        <Container className={pad}>
          <div data-reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
            <SectionHeading className="lg:col-span-7" eyebrow="Salary and tax calculator" id="calc-title" title="See the income tax and take-home on a salary" />
            <p className={`${lead} lg:col-span-5`}>Enter a monthly salary and see the income tax and take-home for the country you selected.</p>
          </div>
          <div data-reveal className="mt-12 lg:mt-16"><TaxCalculator /></div>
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
      <Reviews />

      <section aria-labelledby="pricing-title" className="mk-wash-alt">
        <Container className={pad}>
          <div data-reveal><SectionHeading eyebrow="Pricing" id="pricing-title" title="Plans sized by your headcount" text="Every plan starts with a 14-day free trial." /></div>
          <div data-reveal className="mt-10 lg:mt-12">
            {plans.length === 0 ? <PlansPending /> : (
              <>
                <PricingCards plans={plans} discount={discount} compact />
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
