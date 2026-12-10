"use client";
/**
 * Chat window of the website's AI assistant (opened from the launcher in ContactWidgets).
 * The visitor gets FREE_ANSWERS answers, then leaves name, e-mail and phone to keep chatting; the details and
 * the conversation go to Platform -> Chat leads. The conversation survives page changes within the visit.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowUp, Lock, Sparkles, X } from "lucide-react";

interface Turn { role: "user" | "assistant"; content: string }
const FREE_ANSWERS = 5;
const GREETING = "Hi, I am the NexHR assistant. Ask me about features, pricing, the free trial, attendance and geofencing, payroll or the mobile app.";
const SUGGESTIONS = ["What does NexHR include?", "How much does it cost?", "How does geofencing work?", "Is there a mobile app?"];
const K = { session: "nexhr_ai_session", lead: "nexhr_ai_lead", chat: "nexhr_ai_chat" };

const read = (store: "local" | "session", key: string) => { try { return (store === "local" ? localStorage : sessionStorage).getItem(key); } catch { return null; } };
const write = (store: "local" | "session", key: string, value: string) => { try { (store === "local" ? localStorage : sessionStorage).setItem(key, value); } catch { /* private mode */ } };
function sessionId(): string {
  let id = read("local", K.session);
  if (!id) { id = crypto.randomUUID(); write("local", K.session, id); }
  return id;
}

/** Turns the site paths the assistant mentions (/pricing, /register ...) into links. */
function Linked({ text }: { text: string }) {
  const parts = text.split(/(\/(?:register|pricing|features|contact|privacy|terms|solutions)\b)/g);
  return <>{parts.map((p, i) => (i % 2 ? <Link key={i} href={p} className="font-medium text-brand-700 underline underline-offset-2">{p === "/register" ? "the sign-up page" : `the ${p.slice(1)} page`}</Link> : <Fragment key={i}>{p}</Fragment>))}</>;
}

/** `autoOpened`: the window opened by itself while the visitor was reading, so it must not grab the keyboard. */
export function AssistantPanel({ onClose, autoOpened = false, ai = false }: { onClose: () => void; autoOpened?: boolean; ai?: boolean }) {
  const pathname = usePathname();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [hasLead, setHasLead] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  /** False until the saved conversation has been read, so the first render cannot overwrite it with an empty one. */
  const [loaded, setLoaded] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { const saved = JSON.parse(read("session", K.chat) || "[]"); if (Array.isArray(saved)) setTurns(saved); } catch { /* start fresh */ }
    setHasLead(read("local", K.lead) === "1");
    setLoaded(true);
    if (!autoOpened) input.current?.focus();
  }, []);
  useEffect(() => { if (loaded) write("session", K.chat, JSON.stringify(turns)); }, [turns, loaded]);

  const answered = turns.filter((t) => t.role === "assistant").length;
  const awaitingReply = turns[turns.length - 1]?.role === "user";
  const needLead = !hasLead && answered >= FREE_ANSWERS;
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" }); }, [turns, busy, needLead, error]);

  const post = async (payload: Record<string, unknown>) => {
    const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: sessionId(), ...payload }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
    return data as { reply?: string; needLead?: boolean; ok?: boolean };
  };

  /** Sends the conversation and appends the reply. Called with the turns to send (ending in the visitor's message). */
  const ask = async (next: Turn[]) => {
    setBusy(true); setError("");
    try {
      const data = await post({ action: "ask", messages: next });
      if (data.reply) setTurns([...next, { role: "assistant", content: data.reply }]);
      else if (data.needLead) { setHasLead(false); write("local", K.lead, "0"); }
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  };

  const send = (question: string) => {
    const q = question.trim();
    if (!q || busy || needLead) return;
    const next: Turn[] = [...turns, { role: "user", content: q.slice(0, 600) }];
    setTurns(next); setText("");
    void ask(next);
  };

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true); setFormError("");
    try {
      await post({ action: "lead", ...form, page: pathname, messages: turns });
      setHasLead(true); write("local", K.lead, "1");
      const thanks: Turn = { role: "assistant", content: `Thank you, ${form.name.trim().split(/\s+/)[0]}. Our team will get in touch. Meanwhile, ask me anything else.` };
      // A question typed before the form was shown is still waiting for its answer.
      if (awaitingReply) await ask(turns); else setTurns([...turns, thanks]);
      input.current?.focus();
    } catch (err) { setFormError(err instanceof Error ? err.message : "Could not save. Please try again."); }
    finally { setSaving(false); }
  };

  const field = "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-[14px] text-ink placeholder:text-muted/80 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20";
  return (
    <div role="dialog" aria-label="NexHR assistant" className="flex max-h-[min(36rem,calc(100dvh-7.5rem))] w-[min(23.5rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl bg-white shadow-[0_30px_80px_-24px_rgb(14_18_48/0.55)] ring-1 ring-black/5">
      <div className="relative shrink-0 overflow-hidden bg-noir-900 px-5 py-4 text-white">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-brand-500/50 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="ai-orb grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white"><Sparkles className="h-5 w-5" aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[15.5px] font-semibold leading-tight">NexHR Assistant<span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-200">{ai ? "AI" : "Help"}</span></div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-white/65"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Answers about the product, instantly</div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close assistant" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="h-4 w-4" /></button>
        </div>
      </div>

      <div ref={scroller} aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-canvas px-4 py-4">
        <Bubble role="assistant"><Linked text={GREETING} /></Bubble>
        {turns.length === 0 && (
          <div className="flex flex-wrap gap-2 pl-1">
            {SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => send(s)} className="min-h-9 rounded-full border border-brand-200 bg-white px-3.5 text-[13px] font-medium text-brand-700 transition-colors hover:border-brand-400 hover:bg-brand-50">{s}</button>)}
          </div>
        )}
        {turns.map((t, i) => <Bubble key={i} role={t.role}>{t.role === "assistant" ? <Linked text={t.content} /> : t.content}</Bubble>)}
        {busy && <Bubble role="assistant"><span className="flex h-5 items-center gap-1" aria-label="Typing">{[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d * 140}ms` }} />)}</span></Bubble>}
        {error && <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">{error}{awaitingReply && <button type="button" onClick={() => ask(turns)} className="ml-2 font-semibold underline">Retry</button>}</p>}

        {needLead && (
          <form onSubmit={submitLead} className="rounded-2xl border border-brand-200 bg-white p-4 shadow-sm">
            <p className="text-[14.5px] font-semibold leading-snug text-ink">Where can our team reach you?</p>
            <p className="mt-1 text-[13px] leading-snug text-muted">Leave your details to keep chatting. A NexHR specialist will follow up with answers for your company.</p>
            <div className="mt-3 space-y-2">
              <input required minLength={2} maxLength={120} autoComplete="name" placeholder="Your name" aria-label="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
              <input required type="email" maxLength={200} autoComplete="email" placeholder="Work e-mail" aria-label="Work e-mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={field} />
              <input required type="tel" maxLength={40} autoComplete="tel" placeholder="Phone or WhatsApp number" aria-label="Phone or WhatsApp number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={field} />
            </div>
            {formError && <p role="alert" className="mt-2 text-[13px] text-red-700">{formError}</p>}
            <button type="submit" disabled={saving} className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-600 text-[14.5px] font-semibold text-white hover:bg-brand-700 disabled:opacity-60">{saving ? "Saving..." : "Continue chatting"}</button>
            <p className="mt-2.5 flex items-start gap-1.5 text-[11.5px] leading-snug text-muted"><Lock className="mt-px h-3 w-3 shrink-0" aria-hidden /><span>Used only to contact you about NexHR. See our <Link href="/privacy" className="underline">privacy policy</Link>.</span></p>
          </form>
        )}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex shrink-0 items-center gap-2 border-t border-line bg-white px-3 py-3">
        <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={600} disabled={needLead} aria-label="Your question"
          placeholder={needLead ? "Add your details above to continue" : "Ask a question..."}
          className="h-11 min-w-0 flex-1 rounded-full bg-canvas px-4 text-[14px] text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:opacity-70" />
        <button type="submit" disabled={busy || needLead || !text.trim()} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-600 text-white transition-colors hover:bg-brand-700 disabled:bg-line disabled:text-muted"><ArrowUp className="h-5 w-5" /></button>
      </form>
      <p className="shrink-0 bg-white px-4 pb-2.5 text-center text-[11px] text-muted">{ai ? "AI assistant. For anything important, confirm with our team." : "Automatic answers about NexHR. For anything else, our team will help."}</p>
    </div>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  return (
    <div className={role === "user" ? "flex justify-end" : "flex justify-start"}>
      <div className={role === "user"
        ? "max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-md bg-brand-600 px-3.5 py-2.5 text-[14px] leading-relaxed text-white"
        : "max-w-[88%] whitespace-pre-line rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-ink shadow-sm ring-1 ring-black/[0.04]"}>{children}</div>
    </div>
  );
}

/** Launcher shown above the phone button. */
export function AssistantLauncher({ open, onToggle, ai = false }: { open: boolean; onToggle: () => void; ai?: boolean }) {
  return (
    <button type="button" onClick={onToggle} aria-expanded={open} aria-label={open ? "Close the NexHR assistant" : "Ask the NexHR assistant"} className="group relative flex items-center">
      {!open && <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-noir-900 px-3.5 py-2 text-[12.5px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 sm:block">{ai ? "Ask our AI assistant" : "Ask a question"}</span>}
      <span className="ai-orb relative grid h-14 w-14 place-items-center rounded-full text-white transition-transform group-hover:scale-105">
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" aria-hidden />}
        {!open && <span className="absolute -right-0.5 -top-0.5 rounded-full bg-white px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide text-brand-700 shadow ring-1 ring-black/5">{ai ? "AI" : "Help"}</span>}
      </span>
    </button>
  );
}
