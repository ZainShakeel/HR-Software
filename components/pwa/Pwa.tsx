"use client";
/**
 * Installable-app pieces:
 *  - <PwaRegister /> registers the service worker (production only) and remembers the browser's install prompt.
 *  - <InstallButton /> installs the app when the browser allows a one-tap install; otherwise it opens the exact
 *    steps for this device and browser, so a tap never does nothing.
 *  - <InstallApp /> is the small card offering the app on phones.
 */
import { useEffect, useState, useSyncExternalStore } from "react";
import { CheckCircle2, Download, MoreVertical, Share, SquarePlus, X } from "lucide-react";

interface InstallPromptEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }

let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function PwaRegister() {
  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); deferred = e as InstallPromptEvent; emit(); };
    const onInstalled = () => { deferred = null; emit(); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => { /* the site works without it */ });
    }
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);
  return null;
}

type Device = "ios-safari" | "ios-other" | "android" | "desktop";
interface Env { ready: boolean; standalone: boolean; device: Device; inApp: boolean }

/** What we can tell about this browser. `ready` is false during server render and the first paint. */
function useEnv(): Env {
  const [env, setEnv] = useState<Env>({ ready: false, standalone: false, device: "desktop", inApp: false });
  useEffect(() => {
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
    const iosSafari = ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    setEnv({
      ready: true,
      standalone: window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true,
      device: ios ? (iosSafari ? "ios-safari" : "ios-other") : /Android/.test(ua) ? "android" : "desktop",
      // Apps such as WhatsApp, Facebook and Instagram open links in their own mini browser, which cannot install apps.
      inApp: /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Line\/|; wv\)/.test(ua),
    });
  }, []);
  return env;
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return <li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-[12.5px] font-bold text-brand-700">{n}</span><span className="min-w-0 pt-0.5">{children}</span></li>;
}
const icon = "mx-0.5 inline h-4 w-4 -translate-y-px text-ink";

/** The steps for this device, shown when a one-tap install is not available. */
export function InstallSteps({ env }: { env: Env }) {
  if (env.standalone) return <p className="flex items-start gap-2 text-[14.5px] leading-relaxed text-ink"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />NexHR is already installed and you are using the app right now.</p>;
  if (env.inApp) return (
    <ol className="space-y-3 text-[14.5px] leading-relaxed text-ink">
      <Step n={1}>This page is open inside another app, which cannot install apps. Tap the menu <MoreVertical className={icon} aria-label="menu" /> at the top.</Step>
      <Step n={2}>Choose <b>Open in Chrome</b> (Android) or <b>Open in Safari</b> (iPhone).</Step>
      <Step n={3}>Tap <b>Install app</b> again there.</Step>
    </ol>
  );
  if (env.device === "ios-safari") return (
    <ol className="space-y-3 text-[14.5px] leading-relaxed text-ink">
      <Step n={1}>Tap <b>•••</b> at the bottom right of Safari, then <b>Share</b> <Share className={icon} aria-label="Share" />. (On older iPhones the Share button is in the bottom bar itself.)</Step>
      <Step n={2}>Scroll down the list and tap <b>Add to Home Screen</b> <SquarePlus className={icon} aria-hidden />.</Step>
      <Step n={3}>Tap <b>Add</b>. NexHR appears on your home screen like any other app.</Step>
      <li className="rounded-xl bg-canvas px-3.5 py-3 text-[13px] leading-relaxed text-muted">Apple does not let any website install itself on iPhone with one tap, so these three taps are the only way. It takes about ten seconds and is needed once.</li>
    </ol>
  );
  if (env.device === "ios-other") return (
    <ol className="space-y-3 text-[14.5px] leading-relaxed text-ink">
      <Step n={1}>On iPhone and iPad, apps install from <b>Safari</b>. Open this page in Safari.</Step>
      <Step n={2}>Tap the Share button <Share className={icon} aria-label="Share" />, then <b>Add to Home Screen</b>.</Step>
    </ol>
  );
  if (env.device === "android") return (
    <ol className="space-y-3 text-[14.5px] leading-relaxed text-ink">
      <Step n={1}>Open this page in <b>Chrome</b>, then tap the menu <MoreVertical className={icon} aria-label="menu" /> at the top right.</Step>
      <Step n={2}>Tap <b>Add to Home screen</b>, then <b>Install</b>.</Step>
      <Step n={3}>If you only see <b>Open app</b>, NexHR is already installed: look for its icon on your home screen.</Step>
    </ol>
  );
  return (
    <ol className="space-y-3 text-[14.5px] leading-relaxed text-ink">
      <Step n={1}>Use <b>Chrome</b> or <b>Edge</b>. Look at the right end of the address bar for the install icon <Download className={icon} aria-hidden />, or open the browser menu <MoreVertical className={icon} aria-label="menu" />.</Step>
      <Step n={2}>Choose <b>Install NexHR</b> (Chrome: Cast, save and share → Install page as app. Edge: Apps → Install this site as an app).</Step>
      <Step n={3}>If you see <b>Open in app</b> instead, NexHR is already installed on this computer.</Step>
    </ol>
  );
}

/**
 * "Install app" button. One tap installs where the browser supports it; anywhere else it shows the steps.
 * Renders its children as the label; pass className to style it.
 */
export function InstallButton({ className, children, onInstalled }: { className?: string; children?: React.ReactNode; onInstalled?: () => void }) {
  const canPrompt = useSyncExternalStore(subscribe, () => deferred !== null, () => false);
  const env = useEnv();
  const [help, setHelp] = useState(false);

  useEffect(() => {
    if (!help) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setHelp(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [help]);

  const click = async () => {
    const ev = deferred;
    if (!ev || !canPrompt) { setHelp(true); return; }
    try {
      await ev.prompt();
      const { outcome } = await ev.userChoice;
      deferred = null; emit();
      if (outcome === "accepted") onInstalled?.();
    } catch {
      // The browser refused to show its own dialog (already shown once, or blocked): fall back to the steps.
      deferred = null; emit();
      setHelp(true);
    }
  };

  return (
    <>
      <button type="button" onClick={click} className={className}>{children ?? <><Download className="h-4 w-4" aria-hidden />Install app</>}</button>
      {help && (
        <div className="fixed inset-0 z-[70] grid place-items-end p-3 sm:place-items-center sm:p-4">
          <div aria-hidden onClick={() => setHelp(false)} className="absolute inset-0 bg-noir-950/55 backdrop-blur-[2px]" />
          <div role="dialog" aria-modal="true" aria-labelledby="install-help-title" className="relative w-full max-w-md rounded-3xl bg-white p-6 text-left shadow-[0_30px_80px_-20px_rgb(14_18_48/0.6)]">
            <button type="button" onClick={() => setHelp(false)} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-canvas hover:text-ink"><X className="h-4 w-4" /></button>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/pwa/icon-192.png" alt="" className="h-12 w-12 rounded-2xl ring-1 ring-line" />
              <div>
                <p id="install-help-title" className="text-[17px] font-semibold leading-tight text-ink">Install NexHR</p>
                <p className="text-[13px] text-muted">Free. No app store needed.</p>
              </div>
            </div>
            <div className="mt-5"><InstallSteps env={env} /></div>
            <button type="button" onClick={() => setHelp(false)} className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-600 text-[14.5px] font-semibold text-white hover:bg-brand-700">Got it</button>
          </div>
        </div>
      )}
    </>
  );
}

const DISMISS_KEY = "nexhr_install_dismissed";

/** Card at the bottom of the screen on phones and tablets, until the app is installed or the visitor closes it. */
export function InstallApp() {
  const env = useEnv();
  const [dismissed, setDismissed] = useState(true);
  useEffect(() => { try { setDismissed(Number(localStorage.getItem(DISMISS_KEY) || 0) > Date.now()); } catch { setDismissed(false); } }, []);
  const dismiss = (days: number) => {
    setDismissed(true);
    try { localStorage.setItem(DISMISS_KEY, String(Date.now() + days * 86_400_000)); } catch { /* private mode */ }
  };

  if (!env.ready || env.standalone || dismissed) return null;
  return (
    <div className="no-print fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-[0_18px_48px_-16px_rgb(14_18_48/0.45)] lg:hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/pwa/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl ring-1 ring-line" />
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold leading-snug text-ink">Install the NexHR app</p>
        <p className="mt-0.5 text-[12.5px] leading-snug text-muted">One tap from your home screen. No store needed.</p>
      </div>
      <InstallButton onInstalled={() => dismiss(365)} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-[13.5px] font-semibold text-white hover:bg-brand-700"><Download className="h-4 w-4" aria-hidden />Install</InstallButton>
      <button type="button" onClick={() => dismiss(14)} aria-label="Not now" className="grid h-10 w-8 shrink-0 place-items-center rounded-lg text-muted hover:text-ink"><X className="h-4 w-4" /></button>
    </div>
  );
}
