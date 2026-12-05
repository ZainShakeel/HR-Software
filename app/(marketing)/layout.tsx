import Link from "next/link";
import { Smartphone } from "lucide-react";
import { InstallButton } from "@/components/pwa/Pwa";
import { CurrencyProvider } from "@/components/marketing/currency";
import { HeaderServer } from "@/components/marketing/HeaderServer";
import { MotionRoot } from "@/components/marketing/motion";
import { Container, Wordmark } from "@/components/marketing/parts";
import { MarketingStyles } from "@/components/marketing/styles";
import { SocialLinks } from "@/components/marketing/Social";
import { ContactWidgets } from "@/components/marketing/ContactWidgets";
import { OfferBanner } from "@/components/marketing/OfferBanner";
import { SiteExtras } from "@/components/marketing/SiteExtras";
import { UpdatesForm } from "@/components/marketing/UpdatesForm";

const FOOTER = [
  { title: "Product", links: [{ href: "/features", label: "All features" }, { href: "/solutions", label: "Solutions" }, { href: "/pricing", label: "Pricing" }, { href: "/register", label: "Start free trial" }] },
  { title: "Resources", links: [{ href: "/guides", label: "Guides" }, { href: "/glossary", label: "HR glossary" }, { href: "/#calculator", label: "Salary and tax calculator", desktopOnly: true }] },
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
      <HeaderServer />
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
              {/* Installs in one tap where the browser allows it, otherwise shows the steps for this device.
                  Phones and tablets show it here; on desktop it sits under the Account links on the right. */}
              <InstallButton className="mt-6 inline-flex lg:hidden min-h-12 items-center gap-3 rounded-xl border border-white/15 bg-white/[0.06] py-2 pl-3 pr-5 text-left transition-colors hover:border-white/30 hover:bg-white/10">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-600 text-white"><Smartphone className="h-[18px] w-[18px]" aria-hidden /></span>
                <span className="leading-tight"><span className="block text-[14px] font-semibold text-white">Install the app</span><span className="block text-[12px] text-white/60">Free on Android, iPhone and desktop</span></span>
              </InstallButton>
            </div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
              {FOOTER.map((g) => (
                <div key={g.title}>
                  <h2 className={footHead}>{g.title}</h2>
                  <ul className="mt-3">
                    {g.links.map((l) => <li key={l.href + l.label} className={"desktopOnly" in l && l.desktopOnly ? "hidden md:block" : undefined}><Link href={l.href} className={footLink}>{l.label}</Link></li>)}
                  </ul>
                  {g.title === "Account" && (
                    <InstallButton className="mt-4 hidden items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.06] py-1.5 pl-1.5 pr-3 text-left transition-colors hover:border-white/30 hover:bg-white/10 lg:inline-flex">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-600 text-white"><Smartphone className="h-4 w-4" aria-hidden /></span>
                      <span className="text-[13.5px] font-semibold text-white">Install app</span>
                    </InstallButton>
                  )}
                </div>
              ))}
            </nav>
          </div>
          <div className="flex flex-col gap-2 border-t border-white/15 pb-24 pt-6 text-[13px] text-white/60 sm:flex-row sm:items-center sm:justify-between sm:pb-6 lg:pr-72">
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
      <ContactWidgets email={process.env.CONTACT_EMAIL || "sales@nexhr.co"} ai={Boolean(process.env.ANTHROPIC_API_KEY)} />
    </div>
  );
}
