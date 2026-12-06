import type { Metadata } from "next";
import { GlossaryList } from "@/components/marketing/GlossaryList";
import { Container, CtaBand, PageHero, CtaRow } from "@/components/marketing/parts";

export const metadata: Metadata = {
  title: "HR and payroll glossary",
  description: "Plain definitions of common HR and payroll terms: accrual, allowance, basic salary, gross and net pay, overtime, pro-rata, statutory deductions, tax slabs and more.",
};

export default function GlossaryPage() {
  return (
    <>
      <PageHero eyebrow="HR glossary" title="HR and payroll terms, in plain words." text="Short definitions of the words that come up when you run attendance, leave and payroll, with a note on how NexHR handles each one.">
        <CtaRow className="mt-8" secondary={{ href: "/guides", label: "Read the guides" }} />
      </PageHero>
      <section aria-label="Glossary" className="bg-white">
        <Container className="pb-16 sm:pb-24"><GlossaryList /></Container>
      </section>
      <CtaBand title="See these terms at work in your own payroll." text="Start a free 14-day trial and run a month with your own people and policies." />
    </>
  );
}
