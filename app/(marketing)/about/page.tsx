import type { Metadata } from "next";
import { Compass, HeartHandshake, Lock, SlidersHorizontal } from "lucide-react";
import { Container, CtaBand, Eyebrow, PageHero, PrimaryCta, SecondaryCta, SectionHeading, CtaRow } from "@/components/marketing/parts";

export const metadata: Metadata = {
  title: "About",
  description: "NexHR exists to give growing companies one dependable system for people, time and payroll.",
};

const PRINCIPLES = [
  { icon: Compass, title: "Configurable by country", text: "Each company picks its currency, timezone and weekend days. Tax slabs and statutory deductions, such as social security and pension or retirement funds, are settings you enter once." },
  { icon: SlidersHorizontal, title: "Your policy, not ours", text: "Weekends, grace minutes, leave quotas, pay day, overtime and deductions are settings. NexHR adapts to how your company already works." },
  { icon: HeartHandshake, title: "Useful for everyone", text: "Employees check in, apply for leave and see payslips. Managers approve for their team. HR and owners see the whole company. Each person gets what they need and no more." },
  { icon: Lock, title: "Careful with data", text: "Every company has its own workspace. Access follows roles and reporting lines, and changes made by admins are written to an audit log." },
];
const READY = [
  { value: "6", label: "leave types ready on day one" },
  { value: "14", label: "days of free trial with every module" },
  { value: "4", label: "roles, from owner to employee" },
  { value: "12", label: "modules in every trial" },
];
const prose = "mt-3 space-y-4 text-[16px] leading-relaxed text-muted";
const BEFORE = ["Attendance in one register", "Leave in another", "Salaries in a spreadsheet", "Employee files in a cabinet"];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About NexHR" title="One dependable system for people, time and payroll." text="We build HR software for companies that have outgrown registers and spreadsheets but do not want an enterprise project to replace them.">
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <PrimaryCta />
          <SecondaryCta href="/contact">Talk to our team</SecondaryCta>
        </div>
      </PageHero>

      <section aria-labelledby="mission-title" className="bg-white">
        <Container className="py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <Eyebrow>Our mission</Eyebrow>
              <h2 id="mission-title" className="mt-3 font-display text-[clamp(1.5rem,2.6vw,2rem)] font-bold leading-[1.2] tracking-[-0.02em] text-ink">
                Give every growing company one dependable place for its people, their time and their pay.
              </h2>
            </div>
            <div className="space-y-10 lg:col-span-7 lg:col-start-6">
              <div>
                <h3 className="font-display text-[19px] font-bold tracking-tight text-ink">The problem we kept seeing</h3>
                <div className={prose}>
                  <p>In many small and mid-sized companies, attendance lives in one register, leave in another, salaries in a spreadsheet and employee files in a cabinet. The numbers rarely agree, and the end of the month becomes a week of reconciling them.</p>
                  <p>NexHR replaces that with a single record per employee. Attendance, leave, loans and expenses flow into payroll, so the people who run HR can spend their time on the team instead of on the paperwork.</p>
                </div>
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="What NexHR replaces">
                  {BEFORE.map((b) => <li key={b} className="rounded-md border border-line bg-canvas px-3 py-1.5 text-[13px] text-muted line-through">{b}</li>)}
                </ul>
              </div>
              <div className="border-t border-line pt-10">
                <h3 className="font-display text-[19px] font-bold tracking-tight text-ink">Why we built it this way</h3>
                <div className={prose}>
                  <p>HR tools often assume one country's payroll rules, and tools made for large enterprises ask for months of setup. We wanted something a company can start using in an afternoon.</p>
                  <p>So a new workspace arrives set up: leave types, salary components, onboarding and offboarding checklists and letter templates are already there. You change what does not fit and start working.</p>
                  <p>The routine parts run on a schedule. Days are closed, balances accrue and payroll is drafted, with people stepping in to review and approve.</p>
                </div>
                <CtaRow className="mt-8" secondary={{ href: "/features", label: "See what it does" }} />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="principles-title" className="bg-noir-950">
        <Container className="py-16 sm:py-24">
          <SectionHeading onDark eyebrow="What guides us" id="principles-title" title="Principles behind the product" />
          <ul data-reveal className="mt-10 grid gap-x-12 md:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <li key={p.title} className="group -mx-4 grid grid-cols-[1.5rem_1fr] gap-x-4 rounded-xl border-t border-white/10 px-4 py-7 transition-colors duration-300 hover:bg-white/[0.05]">
                <p.icon className="mt-0.5 h-5 w-5 text-brand-300 transition-transform duration-300 group-hover:scale-125 motion-reduce:transition-none" aria-hidden />
                <div>
                  <h3 className="font-display text-[19px] font-bold tracking-tight text-white">{p.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/70">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <CtaRow onDark className="mt-10" secondary={{ href: "/pricing", label: "See pricing" }} />
        </Container>
      </section>

      <section aria-labelledby="ready-title" className="bg-white">
        <Container className="py-16 sm:py-24">
          <SectionHeading eyebrow="Set up on day one" id="ready-title" title="A workspace that arrives already set up" text="What every new company gets the moment it signs up, before changing a single setting." />
          <dl data-reveal className="mt-10 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white lg:grid-cols-4">
            {READY.map((f, i) => (
              <div key={f.label} className={`group flex flex-col-reverse justify-end p-5 transition-colors duration-300 hover:bg-brand-50 sm:p-6 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}>
                <dt className="mt-2 text-[14px] leading-snug text-muted">{f.label}</dt>
                <dd className="font-display text-[32px] font-bold leading-none tracking-tight text-ink tabular-nums transition-colors duration-300 group-hover:text-brand-700 sm:text-[40px]">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <CtaBand title="Try NexHR with your team." text="Create a workspace and see how your month looks with everything in one place." />
    </>
  );
}
