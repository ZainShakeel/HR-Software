import type { Metadata } from "next";
import { Check } from "lucide-react";
import { MODULES } from "@/components/marketing/content";
import { ModuleIndex } from "@/components/marketing/ModuleIndex";
import { Container, CtaBand, PageHero, PrimaryCta, SecondaryCta, SectionHeading } from "@/components/marketing/parts";
import { ProductTour } from "@/components/marketing/ProductTour";

export const metadata: Metadata = {
  title: "Features",
  description: "Everything in NexHR: core HR, geofenced attendance, leave, multi-currency payroll, recruitment, onboarding, performance, loans and expenses, assets, documents, helpdesk, reports and automation.",
};

export default function FeaturesPage() {
  return (
    <>
      <PageHero eyebrow="Features" title="One system for the whole employee journey." text="Twelve modules that work from the same employee record, from the first job application to the final settlement.">
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <PrimaryCta />
          <SecondaryCta href="/pricing">View pricing</SecondaryCta>
        </div>
      </PageHero>

      <section aria-labelledby="tour-title" className="mk-dark mk-navy">
        <Container className="py-16 sm:py-24">
          <SectionHeading onDark eyebrow="Product tour" id="tour-title" title="The six areas you will use every week" text="Sample data, in the shape of the real screens. The tour moves on by itself and pauses while you look." />
          <div className="mt-10"><ProductTour /></div>
        </Container>
      </section>

      <section aria-labelledby="all-title" className="bg-white">
        <Container className="py-16 sm:py-24">
          <SectionHeading eyebrow="Module by module" id="all-title" title="Everything, in detail" />
          <div className="mt-8 lg:mt-12 lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-16">
            <ModuleIndex items={MODULES.map((m) => ({ id: m.id, title: m.title }))} />
            <div className="min-w-0">
              {MODULES.map((m) => (
                <article key={m.id} id={m.id} aria-labelledby={`${m.id}-title`} className="scroll-mt-36 border-b border-line py-10 first:pt-8 last:border-0 last:pb-0 lg:scroll-mt-24 lg:py-12 lg:first:pt-0">
                  <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr] xl:gap-12">
                    <div>
                      <m.icon className="h-6 w-6 text-brand-600" aria-hidden />
                      <h3 id={`${m.id}-title`} className="mt-4 font-display text-[24px] font-bold leading-tight tracking-tight text-ink sm:text-[28px]">{m.title}</h3>
                      <p className="mt-3 text-[16px] leading-relaxed text-muted">{m.intro}</p>
                    </div>
                    <ul className="content-start divide-y divide-line border-y border-line">
                      {m.bullets.map((b) => (
                        <li key={b} className="flex gap-3 py-3 text-[15px] leading-relaxed text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand-600" aria-hidden />{b}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <CtaBand title="See it with your own team." text="Start a free 14-day trial and add your first employees today." />
    </>
  );
}
