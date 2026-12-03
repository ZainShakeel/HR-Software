"use client";
/**
 * Installable-app pieces:
 *  - <PwaRegister /> registers the service worker (production only) and remembers the browser's install prompt.
 *  - <InstallApp /> is a small card offering "Install app" on phones; on iPhone it explains Add to Home Screen.
 */
import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, X } from "lucide-react";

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

const DISMISS_KEY = "nexhr_install_dismissed";

export function InstallApp() {
  const canPrompt = useSyncExternalStore(subscribe, () => deferred !== null, () => false);
  const [ready, setReady] = useState(false);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    const ua = navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
    let dismissed = false;
    try { dismissed = Number(localStorage.getItem(DISMISS_KEY) || 0) > Date.now(); } catch { /* private mode */ }
    setIos(isIos && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua));
    setHidden(standalone || dismissed);
    setReady(true);
  }, []);

  const dismiss = () => {
    setHidden(true);
    // Ask again after two weeks
    try { localStorage.setItem(DISMISS_KEY, String(Date.now() + 14 * 86_400_000)); } catch { /* ignore */ }
  };
  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null; emit();
    if (outcome === "accepted") setHidden(true); else dismiss();
  };

  if (!ready || hidden || (!canPrompt && !ios)) return null;
  return (
    <div className="no-print fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-[0_18px_48px_-16px_rgb(14_18_48/0.45)] lg:hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/pwa/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl ring-1 ring-line" />
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold leading-snug text-ink">Install the NexHR app</p>
        {ios ? (
          <p className="mt-0.5 text-[12.5px] leading-snug text-muted">Tap <Share className="inline h-3.5 w-3.5 -translate-y-px" aria-label="Share" /> below, then <span className="font-medium text-ink">Add to Home Screen</span>.</p>
        ) : (
          <p className="mt-0.5 text-[12.5px] leading-snug text-muted">One tap from your home screen. No store needed.</p>
        )}
      </div>
      {!ios && (
        <button type="button" onClick={install} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-[13.5px] font-semibold text-white hover:bg-brand-700"><Download className="h-4 w-4" />Install</button>
      )}
      <button type="button" onClick={dismiss} aria-label="Not now" className="grid h-10 w-8 shrink-0 place-items-center rounded-lg text-muted hover:text-ink"><X className="h-4 w-4" /></button>
    </div>
  );
}
