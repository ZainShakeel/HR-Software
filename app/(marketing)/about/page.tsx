import type { Metadata } from "next";
import { Compass, HeartHandshake, Lock, SlidersHorizontal } from "lucide-react";
import { Counter } from "@/components/marketing/motion";
import { Container, CtaBand, Em, Eyebrow, PageHero, SectionHeading } from "@/components/marketing/parts";

export const metadata: Metadata = {
  title: "About",
  description: "NexHR exists to give growing companies in Pakistan one dependable system for people, time and payroll.",
};

const PRINCIPLES = [
  { icon: Compass, title: "Local by design", text: "Payroll in PKR, salaried tax slabs by fiscal year, EOBI, provident fund, CNIC and NTN fields. The details that matter here are part of the product, not an afterthought." },
  { icon: SlidersHorizontal, title: "Your policy, not ours", text: "Weekends, grace minutes, leave quotas, pay day, overtime and deductions are settings. NexHR adapts to how your company already works." },
  { icon: HeartHandshake, title: "Useful for everyone", text: "Employees check in, apply for leave and see payslips. Managers approve for their team. HR and owners see the whole company. Each person gets what they need and no more." },
  { icon: Lock, title: "Careful with data", text: "Every company has its own workspace. Access follows roles and reporting lines, and changes made by admins are written to an audit log." },
];
const READY = [
  { value: 6, label: "leave types ready on day one" },
  { value: 6, label: "salaried income-tax slabs, editable in Settings" },
  { value: 4, label: "roles, from owner to employee" },
  { value: 12, label: "modules in every trial" },
];
const BEFORE = ["Attendance in one register", "Leave in another", "Salaries in a spreadsheet", "Employee files in a cabinet"];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About NexHR" title={<>Smarter people. <Em>Stronger business.</Em></>} text="We build HR software for companies that have outgrown registers and spreadsheets but do not want an enterprise project to replace them." />

      <section aria-labelledby="mission-title" className="relative overflow-hidden bg-ivory text-noir-900">
        <div aria-hidden className="mk-lines absolute inset-0" />
        <Container className="relative py-20 sm:py-28">
          <div data-reveal>
            <Eyebrow tone="light">Our mission</Eyebrow>
            <h2 id="mission-title" className="mt-6 max-w-5xl font-display text-[clamp(1.9rem,4.4vw,3.5rem)] font-light leading-[1.12] tracking-[-0.02em] text-noir-900">
              Give every growing company in Pakistan <Em tone="light">one dependable place</Em> for its people, their time and their pay.
            </h2>
          </div>
          <div className="mt-14 grid gap-12 border-t border-noir-900/10 pt-12 lg:grid-cols-2 lg:gap-20">
            <div data-reveal>
              <h3 className="font-display text-2xl font-light tracking-tight text-noir-900">The problem we kept seeing</h3>
              <div className="mt-4 space-y-4 text-[17px] leading-relaxed text-noir-900/70">
                <p>In many small and mid-sized companies, attendance lives in one register, leave in another, salaries in a spreadsheet and employee files in a cabinet. The numbers rarely agree, and the end of the month becomes a week of reconciling them.</p>
                <p>NexHR replaces that with a single record per employee. Attendance, leave, loans and expenses flow into payroll, so the people who run HR can spend their time on the team instead of on the paperwork.</p>
              </div>
              <ul className="mt-8 flex flex-wrap gap-2" aria-label="What NexHR replaces">
                {BEFORE.map((b) => <li key={b} className="rounded-full border border-noir-900/15 px-4 py-2 text-[13px] text-noir-900/55 line-through decoration-[#b08a43]">{b}</li>)}
              </ul>
            </div>
            <div data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
              <h3 className="font-display text-2xl font-light tracking-tight text-noir-900">Why we built it this way</h3>
              <div className="mt-4 space-y-4 text-[17px] leading-relaxed text-noir-900/70">
                <p>HR tools made for other markets tend to miss the things a Pakistani payroll needs, and tools made for large enterprises ask for months of setup. We wanted something a company can start using in an afternoon.</p>
                <p>So a new workspace arrives ready: leave types, salary components, tax slabs, onboarding and offboarding checklists and letter templates are already there. You change what does not fit and start working.</p>
                <p>The routine parts run on a schedule. Days are closed, balances accrue and payroll is drafted, with people stepping in to review and approve.</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="principles-title" className="relative overflow-hidden bg-noir-900">
        <div aria-hidden className="absolute right-[-16rem] top-10 h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.22),transparent)]" />
        <Container className="relative py-20 sm:py-28">
          <SectionHeading eyebrow="What guides us" id="principles-title" title={<>Principles behind <Em>the product</Em>.</>} />
          <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:gap-5">
            {PRINCIPLES.map((p, i) => (
              <li key={p.title} data-reveal data-glow style={{ "--d": `${(i % 2) * 100}ms` } as React.CSSProperties} className="mk-glass mk-lift rounded-[26px] p-7 hover:border-gold-400/35 sm:p-9">
                <div className="flex items-center justify-between gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-full border border-gold-400/35 bg-noir-950/40 text-gold-300"><p.icon className="h-5 w-5" aria-hidden /></span>
                  <span aria-hidden className="font-display text-4xl font-light italic text-ivory/15">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-6 font-display text-[28px] font-light tracking-tight text-ivory/90">{p.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-ivory/65">{p.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="ready-title" className="bg-ivory text-noir-900">
        <Container className="py-20 sm:py-28">
          <SectionHeading tone="light" eyebrow="Ready on day one" id="ready-title" title={<>A workspace that arrives <Em tone="light">already set up</Em>.</>} text="What every new company gets the moment it signs up, before changing a single setting." />
          <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-noir-900/10 pt-12 lg:grid-cols-4">
            {READY.map((f, i) => (
              <div key={f.label} data-reveal style={{ "--d": `${i * 80}ms` } as React.CSSProperties} className="flex flex-col-reverse">
                <dt className="mt-3 max-w-[15rem] text-[14px] leading-snug text-noir-900/65">{f.label}</dt>
                <dd className="font-display text-[clamp(2.6rem,6vw,4.25rem)] font-light leading-none tracking-tight text-noir-900"><Counter value={f.value} /></dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <CtaBand title={<>Try NexHR <Em>with your team</Em>.</>} text="Create a workspace and see how your month looks with everything in one place." />
    </>
  );
}
