import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Bento } from "@/components/marketing/Bento";
import { AUTOMATIONS, FAQS } from "@/components/marketing/content";
import { HeroComposition } from "@/components/marketing/HeroComposition";
import { Container, CtaBand, Eyebrow, Faq, PrimaryCta, SecondaryCta, SectionHeading, textLink, textLinkOnDark } from "@/components/marketing/parts";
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
  { value: "12", label: "modules sharing one employee record" },
  { value: "4", label: "roles: owner, HR admin, manager, employee" },
  { value: "14 days", label: "free trial, no card required" },
  { value: "6", label: "salaried income-tax slabs set up in every new workspace" },
];
const STEPS = [
  { title: "Create your workspace", text: "Sign up with your company name and work e-mail. Leave types, salary components, tax slabs and checklists are set up for you." },
  { title: "Add your people and policies", text: "Add employees, branches and shifts, then adjust weekends, grace minutes, leave quotas and payroll rules to match how you work." },
  { title: "Run your month", text: "Your team checks in and applies for leave, managers approve, and payroll is drafted from the real attendance for you to review and pay." },
];
const WHEN = ["Every evening", "Every month", "On your pay day", "As it happens"];
const lead = "text-[17px] leading-relaxed text-muted";

export default async function HomePage() {
  const plans = await getPublicPlans();
  return (
    <>
      {/* Hero */}
      <section className="bg-white">
        <Container className="pb-16 pt-28 sm:pb-24 sm:pt-36">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <Eyebrow>HR and payroll software for Pakistan</Eyebrow>
              <h1 className="mt-4 font-display text-[clamp(2.25rem,5.4vw,4rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink">
                Employee records, attendance and PKR payroll in one workspace.
              </h1>
              <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-muted sm:text-lg">
                NexHR keeps your people, their check-ins, their leave and their salaries on the same record, so the month closes from real data instead of spreadsheets.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <PrimaryCta />
                <SecondaryCta href="#tour">Take the product tour</SecondaryCta>
              </div>
            </div>
            <ul className="space-y-2.5 text-[14px] text-ink lg:col-span-4 lg:border-l lg:border-line lg:pb-1 lg:pl-8">
              {["14-day free trial", "No card required", "Income-tax slabs, EOBI and provident fund built in"].map((t) => (
                <li key={t} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />{t}</li>
              ))}
            </ul>
          </div>
          <div className="mt-12 sm:mt-16"><HeroComposition /></div>
        </Container>
      </section>

      {/* How it works and facts */}
      <section aria-labelledby="how-title" className="border-y border-line bg-canvas">
        <Container className="py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <SectionHeading eyebrow="How it works" id="how-title" title={<>From <span className="whitespace-nowrap">sign-up</span> to payroll in three steps</>} text="A new workspace arrives set up. You change what does not fit your company, add your people and start working the same afternoon." />
            </div>
            <ol className="lg:col-span-7 lg:col-start-6">
              {STEPS.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-t border-line py-6 first:border-t-0 first:pt-0 sm:grid-cols-[3.5rem_1fr]">
                  <span aria-hidden className="font-display text-[15px] font-bold text-brand-600 tabular-nums">0{i + 1}</span>
                  <div>
                    <h3 className="font-display text-[19px] font-bold tracking-tight text-ink"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <dl data-reveal className="mt-14 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white lg:grid-cols-4">
            {FACTS.map((f, i) => (
              <div key={f.label} className={`flex flex-col-reverse justify-end p-5 sm:p-6 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
                <dt className="mt-2 text-[14px] leading-snug text-muted">{f.label}</dt>
                <dd className="font-display text-[32px] font-bold leading-none tracking-tight text-ink tabular-nums sm:text-[40px]">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Modules */}
      <section aria-labelledby="modules-title" className="bg-white">
        <Container className="py-16 sm:py-24">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
            <SectionHeading className="lg:col-span-7" eyebrow="Modules" id="modules-title" title="Twelve modules that share one employee record" />
            <p className={`${lead} lg:col-span-5`}>No add-ons to stitch together. Attendance feeds leave, leave feeds payroll, and every module knows who reports to whom.</p>
          </div>
          <div data-reveal className="mt-10"><Bento /></div>
        </Container>
      </section>

      {/* Product tour */}
      <section id="tour" aria-labelledby="tour-title" className="mk-dark scroll-mt-16 bg-noir-950">
        <Container className="py-16 sm:py-24">
          <SectionHeading onDark eyebrow="Product tour" id="tour-title" title="How a working month comes together" text="Six areas your team will use every week. The previews show sample data in the shape of the real screens." />
          <div data-reveal className="mt-10"><ProductTour /></div>
        </Container>
      </section>

      {/* Salary and tax calculator */}
      <section id="calculator" aria-labelledby="calc-title" className="scroll-mt-16 bg-canvas">
        <Container className="py-16 sm:py-24">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
            <SectionHeading className="lg:col-span-7" eyebrow="Salary and tax calculator" id="calc-title" title="Check the payroll arithmetic yourself" />
            <p className={`${lead} lg:col-span-5`}>Enter a monthly gross salary. The estimate runs in your browser on the same slab calculation NexHR uses when it drafts a payroll run.</p>
          </div>
          <div data-reveal className="mt-10"><TaxCalculator slabs={PK_TAX_SLABS} /></div>
        </Container>
      </section>

      {/* Automation schedule */}
      <section aria-labelledby="auto-title" className="mk-dark bg-noir-950">
        <Container className="grid gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:gap-8">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <SectionHeading onDark eyebrow="Automation" id="auto-title" title="The routine work runs on a schedule" text="Scheduled jobs run for your workspace every day. You can see each job, when it last ran and run it yourself from Settings." />
            <Link href="/features#reports" className={`${textLinkOnDark} mt-4`}>More about reports and automation<ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
          <ol data-reveal className="border-b border-white/10 lg:col-span-7 lg:col-start-6">
            {AUTOMATIONS.map((a, i) => (
              <li key={a.title} className="grid gap-x-8 gap-y-1 border-t border-white/10 py-6 sm:grid-cols-[9rem_1fr]">
                <p className="text-[13px] font-semibold text-brand-300 sm:pt-1">{WHEN[i % WHEN.length]}</p>
                <div>
                  <h3 className="font-display text-[19px] font-bold tracking-tight text-white">{a.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/70">{a.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Pricing */}
      <section aria-labelledby="pricing-title" className="bg-white">
        <Container className="py-16 sm:py-24">
          <SectionHeading eyebrow="Pricing" id="pricing-title" title="Plans sized by your headcount" text="Every plan starts with a 14-day free trial. Pick the one that fits the number of people you employ." />
          <div className="mt-10">
            {plans.length === 0 ? <PlansPending /> : (
              <>
                <PricingCards plans={plans} compact />
                <Link href="/pricing" className={`${textLink} mt-6`}>Compare plans feature by feature<ArrowRight className="h-4 w-4" aria-hidden /></Link>
              </>
            )}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="border-t border-line bg-canvas">
        <Container className="grid gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:gap-8">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <SectionHeading eyebrow="Questions" id="faq-title" title="Asked before signing up" text="Something else on your mind? We answer every message by e-mail." />
            <SecondaryCta href="/contact" className="mt-6">Contact us</SecondaryCta>
          </div>
          <div className="lg:col-span-7 lg:col-start-6"><Faq items={FAQS} /></div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}

function PlansPending() {
  return (
    <div className="max-w-xl rounded-xl border border-line bg-canvas p-6 sm:p-8">
      <h3 className="font-display text-[22px] font-bold tracking-tight text-ink">Plans are being finalised</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">Start your free trial today, or contact us and we will share pricing for your team size.</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row"><PrimaryCta /><SecondaryCta href="/contact">Contact us</SecondaryCta></div>
    </div>
  );
}
