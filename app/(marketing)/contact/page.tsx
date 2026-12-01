import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/marketing/ContactForm";
import { Container, Em, PageHero } from "@/components/marketing/parts";
import { sendContactMessage } from "./actions";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about NexHR, pricing or moving your HR and payroll? Send us a message and we will reply by e-mail.",
};

export default function ContactPage() {
  const email = process.env.CONTACT_EMAIL || "sales@nexhr.app";
  const details = [
    { icon: Mail, label: "E-mail", value: <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center border-b border-gold-400/50 text-gold-200 transition-colors hover:border-gold-300 hover:text-gold-100">{email}</a> },
    { icon: Phone, label: "Phone", value: "Share your number in the form and we will call you back." },
    { icon: Clock, label: "Hours", value: "Monday to Friday, 9:00 am to 6:00 pm (Pakistan time)" },
    { icon: MapPin, label: "Where we work", value: "Pakistan. We work with customers remotely, nationwide." },
  ];
  return (
    <>
      <PageHero eyebrow="Contact" title={<>Talk to the <Em>NexHR team</Em>.</>} text="Tell us about your company and what you want to fix. We will reply by e-mail." />
      <section aria-label="Contact form and details" className="relative overflow-hidden bg-ivory text-noir-900">
        <div aria-hidden className="mk-lines absolute inset-0" />
        <Container className="relative grid gap-6 py-16 sm:py-24 lg:grid-cols-[1.35fr_1fr] lg:gap-8">
          <div data-reveal><ContactForm action={sendContactMessage} /></div>
          <aside data-reveal style={{ "--d": "120ms" } as React.CSSProperties} aria-labelledby="reach-title" className="relative h-fit overflow-hidden rounded-[28px] bg-noir-950 p-6 text-ivory/80 shadow-[0_40px_90px_-40px_rgba(4,16,12,.75)] sm:p-9">
            <div aria-hidden className="mk-grid absolute inset-0" />
            <div aria-hidden className="absolute right-[-8rem] top-[-8rem] h-[20rem] w-[20rem] rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.35),transparent)]" />
            <div className="relative">
              <h2 id="reach-title" className="font-display text-[28px] font-light tracking-tight text-ivory/90">Other ways to reach us</h2>
              <dl className="mt-6 divide-y divide-ivory/10 border-y border-ivory/10">
                {details.map((d) => (
                  <div key={d.label} className="flex gap-4 py-5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold-400/35 text-gold-300"><d.icon className="h-5 w-5" aria-hidden /></span>
                    <div className="min-w-0">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-300/90">{d.label}</dt>
                      <dd className="mt-1 break-words text-[15px] leading-relaxed text-ivory/75">{d.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-[14px] leading-relaxed text-ivory/55">Already a customer? Use this form and mention your workspace name, or reply to any e-mail from us.</p>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
