import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { EXTRAS, FEATURE_SCREENS, MODULES, PHONE_SCREENS } from "@/components/marketing/content";
import { PhoneShots, ScreenTabs } from "@/components/marketing/Screens";
import { ModuleIndex } from "@/components/marketing/ModuleIndex";
import { Container, CtaBand, PageHero, PrimaryCta, SecondaryCta, SectionHeading, CtaRow } from "@/components/marketing/parts";
import { ProductTour } from "@/components/marketing/ProductTour";

export const metadata: Metadata = {
  title: "Features",
  description: "Everything in NexHR: core HR, attendance with geofencing, biometric machines and shift rosters, leave, multi-currency payroll, recruitment, onboarding, performance, loans and expenses, assets, documents, helpdesk, your own request types, a mobile app, reports and automation.",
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
          <SectionHeading onDark eyebrow="Product tour" id="tour-title" title="The six areas you will use every week" text="Real screens from the product, with sample data. The tour moves on by itself and pauses while you look." />
          <div className="mt-10"><ProductTour /></div>
        </Container>
      </section>

      <section id="screens" aria-labelledby="screens-title" className="scroll-mt-20 bg-canvas">
        <Container className="py-16 sm:py-24">
          <SectionHeading eyebrow="Real screens" id="screens-title" title="See it before you sign up" text="Screenshots of the product itself, from a demo company." />
          <div className="mt-10"><ScreenTabs screens={FEATURE_SCREENS} /></div>
          <h3 className="mt-16 text-center font-display text-[22px] font-bold tracking-tight text-ink">And on a phone</h3>
          <p className="mx-auto mt-2 max-w-xl text-center text-[15px] leading-relaxed text-muted">The same account works in a phone browser and in the app.</p>
          <div className="mt-8"><PhoneShots shots={PHONE_SCREENS} /></div>
          <CtaRow center className="mt-12" secondary={{ href: "/get-app", label: "Get the app" }} />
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
                      <Link href="/register" className="group/cta mt-5 inline-flex min-h-11 items-center gap-1.5 text-[14.5px] font-semibold text-brand-700 hover:text-brand-800">Try it in a free trial<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/cta:translate-x-1" aria-hidden /></Link>
                    </div>
                    <ul className="content-start divide-y divide-line border-y border-line">
                      {m.bullets.map((b) => (
                        <li key={b} className="-mx-3 flex gap-3 rounded-lg px-3 py-3 text-[15px] leading-relaxed text-ink transition-colors duration-200 hover:bg-brand-50"><Check className="mt-1 h-4 w-4 shrink-0 text-brand-600" aria-hidden />{b}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="extras-title" className="bg-canvas">
        <Container className="py-16 sm:py-24">
          <SectionHeading eyebrow="Across every module" id="extras-title" title="Requests, mobile and security" text="Included with the modules above, not sold separately." />
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {EXTRAS.map((x) => (
              <article key={x.id} id={x.id} aria-labelledby={`${x.id}-title`}
                className="group relative flex scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgb(21_26_51/0.04)] transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-[0_28px_60px_-28px_rgb(56_72_224/0.45)] focus-within:border-brand-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7">
                {/* accent line that draws in on hover */}
                <span aria-hidden className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-brand-500 to-brand-300 transition-transform duration-500 group-hover:scale-x-100 group-focus-within:scale-x-100 motion-reduce:transition-none" />
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600 transition-colors duration-300 group-hover:bg-brand-600 group-hover:text-white"><x.icon className="h-6 w-6" aria-hidden /></span>
                <h3 id={`${x.id}-title`} className="mt-5 font-display text-[21px] font-bold leading-tight tracking-tight text-ink">{x.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{x.intro}</p>
                <ul className="mt-5 space-y-2.5">
                  {x.bullets.map((b) => <li key={b} className="flex gap-3 text-[14.5px] leading-relaxed text-ink"><Check className="mt-1 h-4 w-4 shrink-0 text-brand-600" aria-hidden />{b}</li>)}
                </ul>
                <div className="mt-auto pt-7">
                  <Link href={x.cta.href} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-5 text-[14.5px] font-semibold text-brand-700 transition-colors duration-300 hover:bg-brand-700 hover:text-white group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white">
                    {x.cta.label}<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand title="See it with your own team." text="Start a free 14-day trial and add your first employees today." />
    </>
  );
}
