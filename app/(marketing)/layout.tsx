import Link from "next/link";
import { CurrencyProvider } from "@/components/marketing/currency";
import { Header } from "@/components/marketing/Header";
import { MotionRoot } from "@/components/marketing/motion";
import { Container, Wordmark } from "@/components/marketing/parts";
import { MarketingStyles } from "@/components/marketing/styles";
import { MODULES } from "@/components/marketing/content";
import { SocialLinks } from "@/components/marketing/Social";
import { ContactWidgets } from "@/components/marketing/ContactWidgets";
import { OfferBanner } from "@/components/marketing/OfferBanner";
import { SiteExtras } from "@/components/marketing/SiteExtras";
import { UpdatesForm } from "@/components/marketing/UpdatesForm";

const FOOTER = [
  { title: "Product", links: [{ href: "/features", label: "All features" }, { href: "/pricing", label: "Pricing" }, { href: "/#calculator", label: "Salary and tax calculator" }, { href: "/register", label: "Start free trial" }] },
  { title: "Company", links: [{ href: "/about", label: "About NexHR" }, { href: "/contact", label: "Contact" }] },
  { title: "Account", links: [{ href: "/login", label: "Sign in" }, { href: "/register", label: "Create a workspace" }, { href: "/forgot", label: "Forgot password" }] },
];
const footLink = "inline-flex min-h-10 items-center text-[14px] text-white/70 transition-colors hover:text-white";
const footHead = "text-[13px] font-semibold text-white";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mk flex min-h-dvh flex-col overflow-x-clip bg-white text-[15px] text-ink antialiased">
      <MarketingStyles />
      <noscript><style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style></noscript>
      <MotionRoot />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand-600 focus:px-5 focus:py-3 focus:font-semibold focus:text-white">Skip to content</a>
      <CurrencyProvider>
      <Header />
      <main id="main" className="flex-1">{children}</main>
      </CurrencyProvider>

      <footer className="mk-dark border-t border-white/10 bg-noir-950">
        <Container>
          <div className="grid gap-12 py-14 lg:grid-cols-[1fr_2fr] lg:gap-20 lg:py-16">
            <div>
              <Link href="/" aria-label="NexHR home" className="inline-flex min-h-11 items-center"><Wordmark onDark /></Link>
              <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-white/70">HR, attendance and payroll software for growing teams anywhere. One workspace, one record per employee.</p>
              <UpdatesForm />
              <SocialLinks className="mt-6" />
            </div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
              {FOOTER.map((g) => (
                <div key={g.title}>
                  <h2 className={footHead}>{g.title}</h2>
                  <ul className="mt-3">
                    {g.links.map((l) => <li key={l.href + l.label}><Link href={l.href} className={footLink}>{l.label}</Link></li>)}
                  </ul>
                </div>
              ))}
              <div className="col-span-2 sm:col-span-1">
                <h2 className={footHead}>Modules</h2>
                <ul className="mt-3 grid grid-cols-2 gap-x-8 sm:grid-cols-1">
                  {MODULES.slice(0, 6).map((m) => <li key={m.id}><Link href={`/features#${m.id}`} className={footLink}>{m.title}</Link></li>)}
                </ul>
              </div>
            </nav>
          </div>
          <div className="flex flex-col gap-2 border-t border-white/15 py-6 text-[13px] text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} NexHR. All rights reserved.</p>
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <li><Link href="/terms" className="inline-flex min-h-11 items-center hover:text-white">Terms and Conditions</Link></li>
              <li><Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-white">Privacy Policy</Link></li>
            </ul>
          </div>
        </Container>
      </footer>
      <SiteExtras />
      <OfferBanner />
      <ContactWidgets email={process.env.CONTACT_EMAIL || "sales@nexhr.app"} />
    </div>
  );
}
