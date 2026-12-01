import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/marketing/Header";
import { MotionRoot } from "@/components/marketing/motion";
import { Container, Wordmark } from "@/components/marketing/parts";
import { MarketingStyles } from "@/components/marketing/styles";
import { MODULES } from "@/components/marketing/content";

const FOOTER = [
  { title: "Product", links: [{ href: "/features", label: "All features" }, { href: "/pricing", label: "Pricing" }, { href: "/#calculator", label: "Salary and tax calculator" }, { href: "/register", label: "Start free trial" }] },
  { title: "Company", links: [{ href: "/about", label: "About NexHR" }, { href: "/contact", label: "Contact" }] },
  { title: "Account", links: [{ href: "/login", label: "Sign in" }, { href: "/register", label: "Create a workspace" }, { href: "/forgot", label: "Forgot password" }] },
];

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mk flex min-h-dvh flex-col overflow-x-clip bg-noir-950 text-[15px] text-ivory/80 antialiased">
      <MarketingStyles />
      <noscript><style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style></noscript>
      <MotionRoot />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-gold-300 focus:px-5 focus:py-3 focus:font-semibold focus:text-noir-950">Skip to content</a>
      <Header />
      <main id="main" className="flex-1">{children}</main>

      <footer className="relative overflow-hidden border-t border-ivory/10 bg-noir-950">
        <div aria-hidden className="absolute left-[-12rem] top-[-12rem] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.18),transparent)]" />
        <Container className="relative">
          <div className="grid gap-12 py-16 lg:grid-cols-[1.25fr_2fr] lg:gap-16 lg:py-20">
            <div>
              <Link href="/" aria-label="NexHR home" className="inline-flex min-h-11 items-center"><Wordmark /></Link>
              <p className="mt-5 max-w-sm font-display text-2xl font-light leading-snug tracking-tight text-ivory/85">Smarter people. <em className="mk-gold-text italic">Stronger business.</em></p>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-ivory/55">HR, attendance and payroll software for growing companies in Pakistan. One workspace, one record per employee.</p>
              <Link href="/register" className="group mt-7 inline-flex min-h-11 items-center gap-2 border-b border-gold-400/50 pb-1 text-[15px] font-medium text-gold-300 transition-colors hover:border-gold-300 hover:text-gold-200">
                Start your 14-day free trial<ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-4">
              {FOOTER.map((g) => (
                <div key={g.title}>
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-300/90">{g.title}</h2>
                  <ul className="mt-4">
                    {g.links.map((l) => <li key={l.href + l.label}><Link href={l.href} className="inline-flex min-h-11 items-center text-[15px] text-ivory/65 transition-colors hover:text-ivory">{l.label}</Link></li>)}
                  </ul>
                </div>
              ))}
              <div className="col-span-2 sm:col-span-1">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-300/90">Modules</h2>
                <ul className="mt-4 grid grid-cols-2 gap-x-8 sm:grid-cols-1">
                  {MODULES.slice(0, 6).map((m) => <li key={m.id}><Link href={`/features#${m.id}`} className="inline-flex min-h-11 items-center text-[15px] text-ivory/65 transition-colors hover:text-ivory">{m.title}</Link></li>)}
                </ul>
              </div>
            </nav>
          </div>
          <div className="flex flex-col gap-3 border-t border-ivory/10 py-7 text-[13px] text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} NexHR. All rights reserved.</p>
            <p className="uppercase tracking-[0.22em]">Made for payroll in PKR</p>
          </div>
        </Container>
      </footer>
    </div>
  );
}
