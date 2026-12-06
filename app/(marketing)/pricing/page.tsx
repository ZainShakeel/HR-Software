import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Container, CtaBand, Eyebrow, Faq, PrimaryCta, SecondaryCta, SectionHeading, CtaRow } from "@/components/marketing/parts";
import { CurrencyNote } from "@/components/marketing/currency";
import { PlanComparison } from "@/components/marketing/PlanComparison";
import { PricingCards } from "@/components/marketing/PricingCards";
import { getPlanDiscount, getPublicPlans } from "@/lib/platform/public-plans";

// Rendered per request: plans (and reviews) come from the database, which is not reachable while the site is being built.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing",
  description: "NexHR plans are sized by the number of employees. Every plan starts with a 14-day free trial, with monthly or yearly billing in USD.",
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
  { q: "Which currency are we billed in?", a: "Plans are billed in USD. The currency menu at the top of the site shows indicative conversions so you can compare prices in your own currency." },
  { q: "Can we switch between monthly and yearly billing?", a: "Yes. Choose the billing period each time you renew." },
  { q: "Do you offer a plan for larger teams?", a: "If your headcount is above the largest plan listed, contact us and we will set up a plan for your size." },
];

export default async function PricingPage() {
  const [plans, discount] = await Promise.all([getPublicPlans(), getPlanDiscount()]);
  return (
    <>
      <section className="bg-white">
        <Container className="pb-16 pt-28 sm:pb-24 sm:pt-36">
          <div className="max-w-3xl">
            <Eyebrow>Pricing</Eyebrow>
            <h1 className="mt-4 font-display text-[clamp(2.125rem,5vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">Plans sized by the number of people you employ.</h1>
            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-muted sm:text-lg">Start with a 14-day free trial. Choose a plan when you are ready.</p>
          </div>
          <div className="mt-10 sm:mt-12">
            {plans.length === 0 ? (
              <div className="max-w-xl rounded-xl border border-line bg-canvas p-6 sm:p-8">
                <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">Plans are being finalised</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">Published prices will appear here shortly. You can start a free trial now, or contact us for pricing that fits your headcount.</p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row"><PrimaryCta /><SecondaryCta href="/contact">Contact us</SecondaryCta></div>
              </div>
            ) : <PricingCards plans={plans} discount={discount} />}
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-muted">
            {["14-day free trial on every plan", "No card required to start", "Your data stays when you upgrade"].map((t) => (
              <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-brand-600" aria-hidden />{t}</li>
            ))}
          </ul>
        </Container>
      </section>

      {plans.length > 1 && (
        <section aria-labelledby="compare-title" className="border-t border-line bg-canvas">
          <Container className="py-16 sm:py-24">
            <SectionHeading eyebrow="Compare" id="compare-title" title="Plan by plan, line by line" text="What each published plan includes. On a small screen, swipe the table sideways." />
            <div className="mt-10"><PlanComparison plans={plans} discount={discount} /><CurrencyNote className="mt-4" /></div>
          </Container>
        </section>
      )}

      <section aria-labelledby="notes-title" className="bg-noir-950">
        <Container className="grid gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4"><SectionHeading onDark eyebrow="How plans work" id="notes-title" title="What you pay for, and when" /></div>
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {NOTES.map((n) => (
              <div key={n.title} className="border-t border-white/10 py-6">
                <dt className="font-display text-[17px] font-bold tracking-tight text-white">{n.title}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-white/70">{n.text}</dd>
              </div>
            ))}
          </dl>
          <CtaRow onDark className="mt-10" secondary={{ href: "/contact", label: "Ask for a quote" }} />
        </Container>
      </section>

      <section aria-labelledby="pricing-faq-title" className="bg-canvas">
        <Container className="grid gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:gap-8">
          <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <SectionHeading eyebrow="Questions" id="pricing-faq-title" title="Pricing questions" text="Need a quote for a larger team? Write to us and we will set up a plan for your size." />
            <SecondaryCta href="/contact" className="mt-6">Contact us</SecondaryCta>
          </div>
          <div className="lg:col-span-7 lg:col-start-6"><Faq items={PRICING_FAQS} /></div>
        </Container>
      </section>

      <CtaBand />
    </>
  );
}
