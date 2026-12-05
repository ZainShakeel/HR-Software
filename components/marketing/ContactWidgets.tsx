"use client";
/**
 * Floating contact widgets on the public site:
 *  - bottom right: the AI assistant launcher, and below it the "Talk to an expert" pill and contact hub (call, WhatsApp, e-mail, message, demo)
 *  - bottom left: WhatsApp chat launcher with quick replies (opens a real WhatsApp chat), and above it a small
 *    "Get the app" pop-up that links to /get-app
 * The assistant also opens by itself once per visit when the visitor reaches the second-to-last section of a page.
 * Change the number in one place: SUPPORT_PHONE.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mail, MessageSquare, Phone, Send, Smartphone, X } from "lucide-react";
import { SUPPORT_PHONE } from "@/lib/site";
import { AssistantLauncher, AssistantPanel } from "./Assistant";

export { SUPPORT_PHONE };
const AI_AUTO_KEY = "nexhr_ai_auto";
/** Pages where a chat window opening by itself would get in the way of a form. */
const AI_QUIET = ["/register", "/contact", "/get-app", "/terms", "/privacy"];
const DIGITS = SUPPORT_PHONE.replace(/\D/g, "");
const waLink = (text: string) => `https://wa.me/${DIGITS}?text=${encodeURIComponent(text)}`;

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.21-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88Zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.42Z" />
  </svg>
);

/** `ai`: true when a language model answers in the assistant (an API key is configured); it decides the wording and the "AI" tag. */
export function ContactWidgets({ email = "sales@nexhr.co", ai = false }: { email?: string; ai?: boolean }) {
  const [chatOpen, setChatOpen] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  /** True when the assistant opened by itself (not by a tap), so it does not pull up the phone keyboard. */
  const [aiAuto, setAiAuto] = useState(false);
  const pathname = usePathname();
  const busy = useRef(false);
  busy.current = chatOpen || hubOpen || aiOpen;

  // Open the assistant once per visit when the second-to-last section reaches the middle of the screen.
  useEffect(() => {
    if (AI_QUIET.some((p) => pathname.startsWith(p))) return;
    try { if (sessionStorage.getItem(AI_AUTO_KEY) === "1") return; } catch { /* private mode */ }
    let done = false;
    const check = () => {
      if (done) return;
      const sections = [...document.querySelectorAll<HTMLElement>("main section")].filter((el) => el.offsetParent !== null);
      if (sections.length < 3) return;
      const target = sections[sections.length - 2] as HTMLElement;
      if (target.getBoundingClientRect().top > window.innerHeight * 0.5) return;
      // Wait while something else has the visitor's attention: another widget, or the offer pop-up (it locks scrolling).
      if (busy.current || document.body.style.overflow === "hidden") return;
      // The visitor may have used the launcher themselves since this page loaded.
      try { if (sessionStorage.getItem(AI_AUTO_KEY) === "1") { done = true; return; } } catch { /* private mode */ }
      done = true;
      try { sessionStorage.setItem(AI_AUTO_KEY, "1"); } catch { /* ignore */ }
      setAiAuto(true); setAiOpen(true);
    };
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [pathname]);
  const [pillHidden, setPillHidden] = useState(false);
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { try { if (sessionStorage.getItem("nexhr_call_pill") === "0") setPillHidden(true); } catch { /* private mode */ } }, []);
  useEffect(() => { if (chatOpen) inputRef.current?.focus(); }, [chatOpen]);
  useEffect(() => {
    if (!chatOpen && !hubOpen && !aiOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setChatOpen(false); setHubOpen(false); setAiOpen(false); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [chatOpen, hubOpen, aiOpen]);

  const send = (text: string) => window.open(waLink(text), "_blank", "noopener,noreferrer");
  const hidePill = () => { setPillHidden(true); try { sessionStorage.setItem("nexhr_call_pill", "0"); } catch { /* ignore */ } };

  return (
    <>
      {/* ── WhatsApp, bottom left ── */}
      <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-3 sm:bottom-6 sm:left-6 print:hidden">
        {chatOpen && (
          <div role="dialog" aria-label="Chat with NexHR on WhatsApp" className="w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-20px_rgb(14_18_48/0.45)] ring-1 ring-black/5">
            <div className="flex items-center gap-3 bg-[#25D366] px-4 py-3.5 text-white">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-[#25D366]"><WhatsAppIcon className="h-6 w-6" /></span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-semibold leading-tight">NexHR on WhatsApp</div>
                <div className="text-[12px] leading-tight text-white/90">HR, attendance and payroll</div>
              </div>
              <button type="button" onClick={() => setChatOpen(false)} aria-label="Close chat" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20 hover:bg-white/30"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3 bg-[#ECE5DD] px-4 py-4">
              <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 shadow-sm">
                <div className="text-[12.5px] font-semibold text-[#128C7E]">NexHR team</div>
                <p className="mt-0.5 text-[14px] leading-snug text-ink">Welcome to NexHR. Looking for an HR and payroll solution? Tell us what you need and we will help you get started.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => send("Hi NexHR, I would like to book a demo.")} className="min-h-10 rounded-full border border-[#25D366] bg-white px-4 text-[13.5px] font-medium text-[#128C7E] hover:bg-[#25D366]/10">Book a demo</button>
                <Link href="/pricing" onClick={() => setChatOpen(false)} className="inline-flex min-h-10 items-center rounded-full border border-[#25D366] bg-white px-4 text-[13.5px] font-medium text-[#128C7E] hover:bg-[#25D366]/10">See pricing</Link>
                <button type="button" onClick={() => send("Hi NexHR, I would like to talk to sales.")} className="min-h-10 rounded-full border border-[#25D366] bg-white px-4 text-[13.5px] font-medium text-[#128C7E] hover:bg-[#25D366]/10">Talk to sales</button>
              </div>
            </div>
            <form className="flex items-center gap-2 bg-white px-3 py-3" onSubmit={(e) => { e.preventDefault(); send(message.trim() || "Hi NexHR, I have a question."); setMessage(""); }}>
              <input ref={inputRef} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type a message..." aria-label="Your message" maxLength={500}
                className="h-11 min-w-0 flex-1 rounded-full bg-canvas px-4 text-[14px] text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-[#25D366]/40" />
              <button type="submit" aria-label="Send on WhatsApp" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white hover:bg-[#1fb857]"><Send className="h-4 w-4" /></button>
            </form>
            <p className="bg-white px-4 pb-3 text-center text-[11.5px] text-muted">Opens WhatsApp to continue the chat.</p>
          </div>
        )}
        {!chatOpen && <GetAppChip />}
        <button type="button" onClick={() => { setChatOpen((o) => !o); setHubOpen(false); setAiOpen(false); }} aria-expanded={chatOpen} aria-label={chatOpen ? "Close WhatsApp chat" : "Chat with us on WhatsApp"}
          className="grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgb(37_211_102/0.7)] transition-transform hover:scale-105">
          {chatOpen ? <X className="h-6 w-6" /> : <WhatsAppIcon className="h-7 w-7" />}
        </button>
      </div>

      {/* ── Contact hub, bottom right ── */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6 print:hidden">
        {hubOpen && (
          <div role="dialog" aria-label="Contact NexHR" className="w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-20px_rgb(14_18_48/0.45)] ring-1 ring-black/5">
            <div className="bg-noir-900 px-5 py-4 text-white">
              <div className="text-[16px] font-semibold leading-tight">Talk to the NexHR team</div>
              <div className="mt-1 text-[12.5px] leading-snug text-white/65">Pick the way that suits you. We reply within one business day.</div>
            </div>
            <ul className="divide-y divide-line">
              <li><a href={`tel:+${DIGITS}`} className="flex min-h-14 items-center gap-3 px-5 py-3 hover:bg-canvas"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Phone className="h-[18px] w-[18px]" /></span><span className="min-w-0"><span className="block text-[14px] font-semibold text-ink">Call us</span><span className="block truncate text-[13px] text-muted">{SUPPORT_PHONE}</span></span></a></li>
              <li><a href={waLink("Hi NexHR, I have a question.")} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center gap-3 px-5 py-3 hover:bg-canvas"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#25D366]/15 text-[#128C7E]"><WhatsAppIcon className="h-5 w-5" /></span><span className="min-w-0"><span className="block text-[14px] font-semibold text-ink">WhatsApp</span><span className="block truncate text-[13px] text-muted">Chat with us now</span></span></a></li>
              <li><a href={`mailto:${email}`} className="flex min-h-14 items-center gap-3 px-5 py-3 hover:bg-canvas"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><Mail className="h-[18px] w-[18px]" /></span><span className="min-w-0"><span className="block text-[14px] font-semibold text-ink">E-mail</span><span className="block truncate text-[13px] text-muted">{email}</span></span></a></li>
              <li><Link href="/contact" onClick={() => setHubOpen(false)} className="flex min-h-14 items-center gap-3 px-5 py-3 hover:bg-canvas"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><MessageSquare className="h-[18px] w-[18px]" /></span><span className="min-w-0"><span className="block text-[14px] font-semibold text-ink">Send a message</span><span className="block truncate text-[13px] text-muted">Use the contact form</span></span></Link></li>
            </ul>
            <div className="grid grid-cols-2 gap-2 border-t border-line bg-canvas p-3">
              <a href={waLink("Hi NexHR, I would like to book a demo.")} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center rounded-lg border border-line bg-white text-[13.5px] font-semibold text-ink hover:bg-white/60">Book a demo</a>
              <Link href="/register" onClick={() => setHubOpen(false)} className="inline-flex h-11 items-center justify-center rounded-lg bg-brand-600 text-[13.5px] font-semibold text-white hover:bg-brand-700">Start free trial</Link>
            </div>
          </div>
        )}
        {aiOpen && <AssistantPanel ai={ai} autoOpened={aiAuto} onClose={() => setAiOpen(false)} />}
        {!hubOpen && <AssistantLauncher ai={ai} open={aiOpen} onToggle={() => { setAiAuto(false); setAiOpen((o) => !o); setHubOpen(false); setChatOpen(false); try { sessionStorage.setItem(AI_AUTO_KEY, "1"); } catch { /* ignore */ } }} />}
        <div className="flex items-center">
          {!pillHidden && !hubOpen && !aiOpen && (
            <div className="relative -mr-7 hidden rounded-full bg-white py-2.5 pl-6 pr-12 shadow-[0_14px_40px_-16px_rgb(14_18_48/0.45)] ring-1 ring-black/5 sm:block">
              <button type="button" onClick={hidePill} aria-label="Hide phone number" className="absolute -left-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-white text-muted shadow ring-1 ring-black/10 hover:text-ink"><X className="h-3.5 w-3.5" /></button>
              <div className="text-[12.5px] font-medium leading-tight text-brand-600">Talk to an Expert</div>
              <a href={`tel:+${DIGITS}`} className="block text-[16px] font-bold leading-tight tracking-tight text-ink hover:text-brand-700">{SUPPORT_PHONE}</a>
            </div>
          )}
          <button type="button" onClick={() => { setHubOpen((o) => !o); setChatOpen(false); setAiOpen(false); }} aria-expanded={hubOpen} aria-label={hubOpen ? "Close contact options" : "Contact options: call, WhatsApp, e-mail"}
            className="relative grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-white shadow-[0_10px_30px_-8px_rgb(56_72_224/0.75)] ring-4 ring-brand-600/15 transition-transform hover:scale-105">
            {hubOpen ? <X className="h-6 w-6" /> : <Phone className="h-6 w-6" />}
          </button>
        </div>
      </div>
    </>
  );
}

/**
 * Small pop-up above the WhatsApp button that takes visitors to the Get the app page.
 * It pops in shortly after the page loads; closing it hides it for the rest of the visit.
 * Not shown on phones (it covered the hero buttons; the footer has an install button), on the app page itself,
 * or when the site is already running as the installed app.
 */
function GetAppChip() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let hidden = false;
    try { hidden = sessionStorage.getItem("nexhr_app_chip") === "0"; } catch { /* private mode */ }
    const installed = window.matchMedia("(display-mode: standalone)").matches;
    if (hidden || installed) return;
    const t = setTimeout(() => setShow(true), 1200);
    return () => clearTimeout(t);
  }, []);
  const close = () => { setShow(false); try { sessionStorage.setItem("nexhr_app_chip", "0"); } catch { /* ignore */ } };
  if (!show || pathname.startsWith("/get-app")) return null;
  return (
    <div className="app-chip relative hidden items-center sm:flex">
      <Link href="/get-app" aria-label="Get the NexHR app" className="group flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3.5 shadow-[0_12px_32px_-14px_rgb(14_18_48/0.5)] ring-1 ring-black/5 transition-transform hover:scale-[1.03]">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-noir-900 text-white"><Smartphone className="h-[18px] w-[18px]" aria-hidden /></span>
        <span className="leading-tight">
          <span className="block text-[12.5px] font-semibold text-ink">Get the app</span>
          <span className="block text-[10.5px] text-muted">Free · Android and iPhone</span>
        </span>
      </Link>
      <button type="button" onClick={close} aria-label="Hide the app pop-up" className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-white text-muted shadow ring-1 ring-black/10 hover:text-ink"><X className="h-3 w-3" /></button>
    </div>
  );
}
