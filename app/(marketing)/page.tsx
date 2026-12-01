import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { Bento } from "@/components/marketing/Bento";
import { AUTOMATIONS, FAQS, MODULES } from "@/components/marketing/content";
import { HeroComposition } from "@/components/marketing/HeroComposition";
import { Counter } from "@/components/marketing/motion";
import { Container, CtaBand, Em, Eyebrow, Faq, GhostCta, GoldCta, SectionHeading } from "@/components/marketing/parts";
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
  { value: 6, suffix: "", label: "salaried income-tax slabs ready in every new workspace" },
];
const STEPS = [
  { title: "Create your workspace", text: "Sign up with your company name and work e-mail. Leave types, salary components, tax slabs and checklists are set up for you." },
  { title: "Add your people and policies", text: "Add employees, branches and shifts, then adjust weekends, grace minutes, leave quotas and payroll rules to match how you work." },
  { title: "Run your month", text: "Your team checks in and applies for leave, managers approve, and payroll is drafted from the real attendance for you to review and pay." },
];
const WHEN = ["Every evening", "Every month", "On your pay day", "As it happens"];

export default async function HomePage() {
  const plans = await getPublicPlans();
  const marquee = MODULES.map((m) => m.title);
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-noir-950">
        <div aria-hidden className="mk-grid absolute inset-0" />
        <div aria-hidden className="absolute left-1/2 top-[-20rem] h-[44rem] w-[76rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.36),transparent)]" />
        <Container className="relative pb-16 pt-32 sm:pb-24 sm:pt-44">
          <div className="mx-auto max-w-5xl text-center">
            <div data-reveal><Eyebrow center>HR and payroll for Pakistan</Eyebrow></div>
            <h1 data-reveal style={{ "--d": "80ms" } as React.CSSProperties} className="mt-7 font-display text-[clamp(2.75rem,8vw,6.75rem)] font-light leading-[0.98] tracking-[-0.035em] text-ivory/90">
              People, time and pay, <Em>in perfect order</Em>.
            </h1>
            <p data-reveal style={{ "--d": "160ms" } as React.CSSProperties} className="mx-auto mt-7 max-w-2xl text-[17px] leading-relaxed text-ivory/65 sm:text-lg">
              NexHR keeps employee records, geofenced attendance, leave and PKR payroll in one workspace, so the month closes from real data instead of spreadsheets.
            </p>
            <div data-reveal style={{ "--d": "240ms" } as React.CSSProperties} className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <GoldCta />
              <GhostCta href="#tour">Take the product tour</GhostCta>
            </div>
            <ul data-reveal style={{ "--d": "320ms" } as React.CSSProperties} className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-2 text-[13px] text-ivory/55">
              {["14-day free trial", "No card required", "Tax slabs, EOBI and PF built in"].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-gold-300" aria-hidden />{t}</li>
              ))}
            </ul>
          </div>
          <div className="mt-16 sm:mt-20"><HeroComposition /></div>
        </Container>
      </section>

      {/* Module marquee */}
      <section aria-label="Modules included in NexHR" className="mk-marquee-wrap relative overflow-hidden border-y border-ivory/10 bg-noir-950 py-6">
        <ul className="sr-only">{marquee.map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="mk-fade-x overflow-hidden" aria-hidden>
          <div className="mk-marquee">
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0 items-center">
                {marquee.map((t) => (
                  <span key={t} className="flex items-center whitespace-nowrap font-display text-[26px] font-light italic tracking-tight text-ivory/55 sm:text-[34px]">
                    <span className="px-6 sm:px-9">{t}</span><span className="h-1.5 w-1.5 rotate-45 bg-gold-400/80" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facts and how it works */}
      <section aria-labelledby="how-title" className="relative overflow-hidden bg-ivory text-noir-900">
        <div aria-hidden className="mk-lines absolute inset-0" />
        <Container className="relative py-20 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-20">
            <SectionHeading tone="light" eyebrow="How it works" id="how-title" title={<>From sign-up to payroll in <Em tone="light">three steps</Em>.</>} />
            <p data-reveal className="max-w-xl text-[17px] leading-relaxed text-noir-900/70">A new workspace arrives ready to use. You change what does not fit your company, add your people and start working the same afternoon.</p>
          </div>
          <ol className="mt-14 grid gap-px overflow-hidden rounded-[28px] border border-noir-900/10 bg-noir-900/10 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} data-reveal style={{ "--d": `${i * 110}ms` } as React.CSSProperties} className="group bg-[#fdfbf6] p-7 transition-colors duration-500 hover:bg-white sm:p-9">
                <span aria-hidden className="font-display text-[64px] font-light italic leading-none text-[#b08a43] transition-colors duration-500 group-hover:text-[#86672c]">{i + 1}</span>
                <h3 className="mt-6 font-display text-2xl font-light tracking-tight text-noir-900"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-noir-900/70">{s.text}</p>
              </li>
            ))}
          </ol>
          <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-noir-900/10 pt-12 lg:grid-cols-4">
            {FACTS.map((f, i) => (
              <div key={f.label} data-reveal style={{ "--d": `${i * 80}ms` } as React.CSSProperties} className="flex flex-col-reverse">
                <dt className="mt-3 max-w-[15rem] text-[14px] leading-snug text-noir-900/65">{f.label}</dt>
                <dd className="font-display text-[clamp(2.6rem,6vw,4.25rem)] font-light leading-none tracking-tight text-noir-900"><Counter value={f.value} suffix={f.suffix} /></dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Modules bento */}
      <section aria-labelledby="modules-title" className="relative overflow-hidden bg-noir-900">
        <div aria-hidden className="absolute right-[-16rem] top-24 h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.22),transparent)]" />
        <div aria-hidden className="absolute bottom-0 left-[-14rem] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(closest-side,rgba(212,182,118,.09),transparent)]" />
        <Container className="relative py-20 sm:py-28">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-20">
            <SectionHeading eyebrow="Everything HR needs" id="modules-title" title={<>Twelve modules that share <Em>one employee record</Em>.</>} />
            <p data-reveal className="max-w-xl text-[17px] leading-relaxed text-ivory/65">No add-ons to stitch together. Attendance feeds leave, leave feeds payroll, and every module knows who reports to whom.</p>
          </div>
          <div className="mt-14"><Bento /></div>
        </Container>
      </section>

      {/* Product tour */}
      <section id="tour" aria-labelledby="tour-title" className="relative scroll-mt-20 overflow-hidden bg-ivory text-noir-900">
        <Container className="relative py-20 sm:py-28">
          <SectionHeading tone="light" eyebrow="Product tour" id="tour-title" title={<>See how a working month <Em tone="light">comes together</Em>.</>} text="Six areas your team will use every week. The previews show sample data in the shape of the real screens." />
          <div data-reveal className="mt-12"><ProductTour /></div>
        </Container>
      </section>

      {/* Automation timeline */}
      <section aria-labelledby="auto-title" className="relative overflow-hidden bg-noir-950">
        <div aria-hidden className="mk-grid absolute inset-0" />
        <div aria-hidden className="absolute left-[-14rem] top-1/3 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.24),transparent)]" />
        <Container className="relative grid gap-14 py-20 sm:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading eyebrow="Automation" id="auto-title" title={<>The routine work <Em>happens on its own</Em>.</>} text="Scheduled jobs run for your workspace every day. You can see each job, when it last ran and run it yourself from Settings." />
            <Link data-reveal href="/features#reports" className="group mt-8 inline-flex min-h-11 items-center gap-2 border-b border-gold-400/50 pb-1 text-[15px] font-medium text-gold-300 transition-colors hover:border-gold-300 hover:text-gold-200">
              More about reports and automation<ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
          <ol className="relative">
            <span aria-hidden className="absolute bottom-6 left-[11px] top-3 w-px bg-gradient-to-b from-gold-400/70 via-gold-400/25 to-transparent" />
            {AUTOMATIONS.map((a, i) => (
              <li key={a.title} data-reveal style={{ "--d": `${i * 90}ms` } as React.CSSProperties} className="relative pb-6 pl-12 last:pb-0 sm:pl-16">
                <span aria-hidden className="absolute left-0 top-2 grid h-[23px] w-[23px] place-items-center rounded-full border border-gold-400/60 bg-noir-950"><span className="h-1.5 w-1.5 rounded-full bg-gold-300" /></span>
                <div data-glow className="mk-glass mk-lift rounded-[26px] p-6 hover:border-gold-400/35 sm:p-8">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-300">{WHEN[i % WHEN.length]}</p>
                  <h3 className="mt-3 font-display text-[26px] font-light leading-tight tracking-tight text-ivory/90 sm:text-[30px]">{a.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-ivory/65">{a.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Salary and tax calculator */}
      <section id="calculator" aria-labelledby="calc-title" className="relative scroll-mt-20 overflow-hidden bg-ivory text-noir-900">
        <div aria-hidden className="mk-lines absolute inset-0" />
        <Container className="relative py-20 sm:py-28">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-20">
            <SectionHeading tone="light" eyebrow="Salary and tax calculator" id="calc-title" title={<>Try the payroll arithmetic <Em tone="light">yourself</Em>.</>} />
            <p data-reveal className="max-w-xl text-[17px] leading-relaxed text-noir-900/70">Enter a monthly gross salary. The estimate below runs in your browser on the same slab calculation NexHR uses when it drafts a payroll run.</p>
          </div>
          <div data-reveal className="mt-12"><TaxCalculator slabs={PK_TAX_SLABS} /></div>
        </Container>
      </section>

      {/* Pricing */}
      <section aria-labelledby="pricing-title" className="relative overflow-hidden bg-noir-900">
        <div aria-hidden className="absolute left-1/2 top-[-18rem] h-[36rem] w-[64rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.26),transparent)]" />
        <Container className="relative py-20 sm:py-28">
          <SectionHeading align="center" eyebrow="Pricing" id="pricing-title" title={<>Plans sized by <Em>your headcount</Em>.</>} text="Every plan starts with a 14-day free trial. Pick the one that fits the number of people you employ." />
          <div className="mt-12">
            {plans.length === 0 ? <PlansPending /> : (
              <>
                <PricingCards plans={plans} compact />
                <p data-reveal className="mt-10 text-center">
                  <Link href="/pricing" className="group inline-flex min-h-11 items-center gap-2 border-b border-gold-400/50 pb-1 text-[15px] font-medium text-gold-300 transition-colors hover:border-gold-300 hover:text-gold-200">
                    Compare plans feature by feature<ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </p>
              </>
            )}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="bg-ivory text-noir-900">
        <Container className="grid gap-12 py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading tone="light" eyebrow="Questions" id="faq-title" title={<>Asked <Em tone="light">before signing up</Em>.</>} text="Something else on your mind? We answer every message by e-mail." />
            <div data-reveal className="mt-8"><GhostCta tone="light" href="/contact">Contact us</GhostCta></div>
          </div>
          <Faq items={FAQS} />
        </Container>
      </section>

      <CtaBand />
    </>
  );
}

function PlansPending() {
  return (
    <div data-reveal className="mk-glass mx-auto max-w-xl rounded-[28px] p-8 text-center sm:p-10">
      <h3 className="font-display text-3xl font-light tracking-tight text-ivory/90">Plans are being finalised</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-ivory/65">Start your free trial today, or contact us and we will share pricing for your team size.</p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><GoldCta /><GhostCta href="/contact">Contact us</GhostCta></div>
    </div>
  );
}
