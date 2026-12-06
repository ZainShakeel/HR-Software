import type { Metadata } from "next";
import { Download, Laptop, Smartphone, TabletSmartphone } from "lucide-react";
import { Container, CtaBand, PageHero } from "@/components/marketing/parts";
import { InstallButton } from "@/components/pwa/Pwa";

export const metadata: Metadata = {
  title: "Get the app",
  description: "Install NexHR on Android, iPhone or your computer in a few taps. Free, with no app store needed.",
};

const DEVICES = [
  { icon: Smartphone, title: "Android", steps: ["Open this page in Chrome.", "Tap Install app below, then Install.", "No button response? Tap the menu (three dots) at the top right, then Add to Home screen."] },
  { icon: TabletSmartphone, title: "iPhone and iPad", steps: ["Open this page in Safari.", "Tap ••• at the bottom right, then Share (older iPhones: the Share button in the bottom bar).", "Tap Add to Home Screen, then Add."] },
  { icon: Laptop, title: "Windows and Mac", steps: ["Open this page in Chrome or Edge.", "Click Install app below, or the install icon at the right end of the address bar.", "NexHR opens in its own window and sits in your Start menu or Dock."] },
];

export default function GetAppPage() {
  return (
    <>
      <PageHero eyebrow="Get the app" title="NexHR on your phone and computer." text="Check in, apply for leave, approve requests and open payslips from your home screen. The app installs straight from the browser: free, and no app store needed.">
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <InstallButton className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-600 px-7 text-[15px] font-semibold text-white transition-colors hover:bg-brand-700"><Download className="h-4 w-4" aria-hidden />Install app</InstallButton>
          <p className="text-[13.5px] text-muted">Works on Android, iPhone, Windows and Mac.</p>
        </div>
      </PageHero>

      <section aria-labelledby="how-install" className="mk-wash">
        <Container className="py-16 sm:py-24">
          <h2 id="how-install" className="font-display text-[28px] font-bold tracking-tight text-ink sm:text-[34px]">How to install on your device</h2>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-muted">The Install app button does it in one tap where the browser allows. Where it cannot, it shows these same steps for your device.</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {DEVICES.map((d) => (
              <div key={d.title} className="group rounded-2xl border border-line bg-white p-6 transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-brand-300 hover:shadow-[0_28px_60px_-28px_rgb(56_72_224/0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600 transition-colors duration-300 group-hover:bg-brand-600 group-hover:text-white"><d.icon className="h-6 w-6" aria-hidden /></span>
                <h3 className="mt-4 text-[18px] font-semibold text-ink">{d.title}</h3>
                <ol className="mt-3 space-y-2.5 text-[14.5px] leading-relaxed text-muted">
                  {d.steps.map((s, i) => <li key={s} className="flex gap-2.5"><span className="grid h-5 w-5 shrink-0 translate-y-0.5 place-items-center rounded-full bg-brand-50 text-[11.5px] font-bold text-brand-700">{i + 1}</span><span>{s}</span></li>)}
                </ol>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-2xl text-[14px] leading-relaxed text-muted">Opened this link from WhatsApp, Facebook or Instagram? Those apps use a mini browser that cannot install apps. Use its menu to open the page in Chrome or Safari first.</p>
        </Container>
      </section>
      <CtaBand title="No account yet?" text="Start a free 14-day trial, add your team and they can install the app the same day." />
    </>
  );
}
