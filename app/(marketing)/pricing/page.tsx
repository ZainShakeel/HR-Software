import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Container, CtaBand, Em, Eyebrow, Faq, GhostCta, GoldCta, SectionHeading } from "@/components/marketing/parts";
import { PlanComparison } from "@/components/marketing/PlanComparison";
import { PricingCards } from "@/components/marketing/PricingCards";
import { getPublicPlans } from "@/lib/platform/public-plans";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Pricing",
  description: "NexHR plans are sized by the number of employees. Every plan starts with a 14-day free trial, with monthly or yearly billing in PKR.",
};

const NOTES = [
  { title: "Sized by headcount", text: "Plans differ by the number of employees you can have in your workspace. Former employees keep their history and do not count." },
  { title: "Trial first, pay later", text: "Every workspace starts with a 14-day free trial. No card is needed to sign up, and your data stays when you move to a paid plan." },
  { title: "Monthly or yearly", text: "Pay month by month, or once a year where a yearly price is offered. Our team confirms the payment and activates your plan." },
  { title: "Change when you grow", text: "Hired past your limit? Request a larger plan from Settings, Plan and billing at any time." },
];
const PRICING_FAQS = [
  { q: "What happens when the trial ends?", a: "You are reminded before the trial ends and again when it does. Choose a plan from Settings, Plan and billing to continue. Your data is kept." },
  { q: "How do we pay?", a: "Request a plan from inside your workspace and our team will share payment details. Once the payment is confirmed, the plan is activated for the paid period and you receive a confirmation by e-mail." },
  { q: "Which employees count towards the limit?", a: "People who currently work for you: on probation, active or serving notice. Employees who have resigned or been terminated stay on record without using your limit." },
  { q: "Can we switch between monthly and yearly billing?", a: "Yes. Choose the billing period each time you renew." },
  { q: "Do you offer a plan for larger teams?", a: "If your headcount is above the largest plan listed, contact us and we will set up a plan for your size." },
];

export default async function PricingPage() {
  const plans = await getPublicPlans();
  return (
    <>
      <section className="relative overflow-hidden bg-noir-950">
        <div aria-hidden className="mk-grid absolute inset-0" />
        <div aria-hidden className="absolute left-1/2 top-[-18rem] h-[40rem] w-[70rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.34),transparent)]" />
        <Container className="relative pb-20 pt-36 sm:pb-28 sm:pt-44">
          <div data-reveal className="mx-auto max-w-3xl text-center">
            <Eyebrow center>Pricing</Eyebrow>
            <h1 className="mt-6 font-display text-[clamp(2.5rem,6.4vw,5rem)] font-light leading-[1.02] tracking-[-0.03em] text-ivory/90">Simple plans that <Em>grow with your team</Em>.</h1>
            <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-ivory/65 sm:text-lg">Start with a 14-day free trial. Choose a plan when you are ready.</p>
          </div>
          <div className="mt-12 sm:mt-14">
            {plans.length === 0 ? (
              <div data-reveal className="mk-glass mx-auto max-w-xl rounded-[28px] p-8 text-center sm:p-10">
                <h2 className="font-display text-3xl font-light tracking-tight text-ivory/90">Plans are being finalised</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-ivory/65">Published prices will appear here shortly. You can start a free trial now, or contact us for pricing that fits your headcount.</p>
                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><GoldCta /><GhostCta href="/contact">Contact us</GhostCta></div>
              </div>
            ) : <PricingCards plans={plans} />}
          </div>
          <ul data-reveal className="mt-12 flex flex-wrap justify-center gap-x-7 gap-y-2 text-[13px] text-ivory/55">
            {["14-day free trial on every plan", "No card required to start", "Your data stays when you upgrade"].map((t) => (
              <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-gold-300" aria-hidden />{t}</li>
            ))}
          </ul>
        </Container>
      </section>

      {plans.length > 1 && (
        <section aria-labelledby="compare-title" className="bg-ivory text-noir-900">
          <Container className="pb-4 pt-20 sm:pt-28">
            <SectionHeading tone="light" eyebrow="Compare" id="compare-title" title={<>Plan by plan, <Em tone="light">line by line</Em>.</>} text="What each published plan includes. On a small screen, swipe the table sideways." />
            <div className="mt-12"><PlanComparison plans={plans} /></div>
          </Container>
        </section>
      )}

      <section aria-labelledby="notes-title" className="relative overflow-hidden bg-ivory text-noir-900">
        <Container className="py-20 sm:py-28">
          <SectionHeading tone="light" eyebrow="How plans work" id="notes-title" title={<>No surprises <Em tone="light">on the invoice</Em>.</>} />
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[28px] border border-noir-900/10 bg-noir-900/10 sm:grid-cols-2 lg:grid-cols-4">
            {NOTES.map((n, i) => (
              <li key={n.title} data-reveal style={{ "--d": `${i * 80}ms` } as React.CSSProperties} className="bg-[#fdfbf6] p-7 transition-colors duration-500 hover:bg-white">
                <span aria-hidden className="font-display text-4xl font-light italic leading-none text-[#b08a43]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-5 font-display text-[22px] font-light tracking-tight text-noir-900">{n.title}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-noir-900/70">{n.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="pricing-faq-title" className="relative overflow-hidden bg-noir-900">
        <div aria-hidden className="absolute right-[-14rem] top-[-10rem] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.2),transparent)]" />
        <Container className="relative grid gap-12 py-20 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading eyebrow="Questions" id="pricing-faq-title" title={<>Pricing, <Em>answered</Em>.</>} text="Need a quote for a larger team? Write to us and we will set up a plan for your size." />
            <div data-reveal className="mt-8"><GhostCta href="/contact">Contact us</GhostCta></div>
          </div>
          <Faq tone="dark" items={PRICING_FAQS} />
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
