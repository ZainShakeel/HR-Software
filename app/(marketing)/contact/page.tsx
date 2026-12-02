import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/marketing/ContactForm";
import { Container, PageHero } from "@/components/marketing/parts";
import { sendContactMessage } from "./actions";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about NexHR, pricing or moving your HR and payroll? Send us a message and we will reply by e-mail.",
};

export default function ContactPage() {
  const email = process.env.CONTACT_EMAIL || "sales@nexhr.app";
  const details = [
    { icon: Mail, label: "E-mail", value: <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center font-semibold text-brand-600 underline-offset-4 hover:text-brand-800 hover:underline">{email}</a> },
    { icon: Phone, label: "Phone", value: "Share your number in the form and we will call you back." },
    { icon: Clock, label: "Hours", value: "Monday to Friday, 9:00 am to 6:00 pm Pakistan time (UTC+5)" },
    { icon: MapPin, label: "Where we work", value: "We work with customers remotely, worldwide. Our team is based in Pakistan." },
  ];
  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to the NexHR team." text="Tell us about your company and what you want to fix. We will reply by e-mail." />
      <section aria-label="Contact form and details" className="bg-canvas">
        <Container className="grid gap-10 py-12 sm:py-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7"><ContactForm action={sendContactMessage} /></div>
          <aside aria-labelledby="reach-title" className="lg:col-span-4 lg:col-start-9">
            <h2 id="reach-title" className="font-display text-[19px] font-bold tracking-tight text-ink">Other ways to reach us</h2>
            <dl className="mt-4 divide-y divide-line border-y border-line">
              {details.map((d) => (
                <div key={d.label} className="grid grid-cols-[1.25rem_1fr] gap-x-4 py-4">
                  <d.icon className="mt-0.5 h-5 w-5 text-muted" aria-hidden />
                  <div className="min-w-0">
                    <dt className="text-[14px] font-semibold text-ink">{d.label}</dt>
                    <dd className="mt-0.5 break-words text-[15px] leading-relaxed text-muted">{d.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[14px] leading-relaxed text-muted">Already a customer? Use this form and mention your workspace name, or reply to any e-mail from us.</p>
          </aside>
        </Container>
      </section>
    </>
  );
}
