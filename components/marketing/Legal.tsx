import { Container, PageHero } from "@/components/marketing/parts";

export interface LegalSection { title: string; body: (string | string[])[] }

/** Shared layout for the Terms and Privacy pages: hero, "last updated", a contents list and numbered sections. */
export function LegalPage({ eyebrow, title, intro, updated, sections }: { eyebrow: string; title: string; intro: string; updated: string; sections: LegalSection[] }) {
  const id = (i: number) => `section-${i + 1}`;
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} text={intro} />
      <section aria-label={title} className="bg-white">
        <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12">
          <nav aria-label="On this page" className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600">On this page</p>
              <ol className="mt-4 space-y-1 border-l border-line">
                {sections.map((s, i) => (
                  <li key={s.title}><a href={`#${id(i)}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-[14px] text-muted hover:border-brand-500 hover:text-ink">{i + 1}. {s.title}</a></li>
                ))}
              </ol>
              <p className="mt-6 text-[13px] text-muted">Last updated: {updated}</p>
            </div>
          </nav>
          <div className="lg:col-span-8">
            {sections.map((s, i) => (
              <section key={s.title} id={id(i)} className="scroll-mt-24 border-b border-line py-8 first:pt-0 last:border-0">
                <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">{i + 1}. {s.title}</h2>
                <div className="mt-4 space-y-4 text-[15.5px] leading-relaxed text-ink/80">
                  {s.body.map((b, k) => Array.isArray(b)
                    ? <ul key={k} className="list-disc space-y-2 pl-5 marker:text-brand-500">{b.map((li) => <li key={li}>{li}</li>)}</ul>
                    : <p key={k}>{b}</p>)}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
