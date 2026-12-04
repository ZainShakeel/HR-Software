"use client";
/**
 * The five offer layouts. Used by the website pop-up (OfferBanner) and by the live previews in Platform -> Offers.
 * `onAction` runs when a button is pressed (the pop-up closes itself); in a preview the buttons do nothing.
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock, Gift, Megaphone, PartyPopper, Scissors, Sparkles, Tag } from "lucide-react";
import type { PublicOffer } from "@/lib/offers";

const BULLET_ICONS = [Gift, Sparkles, Check];

function Buttons({ offer, tone, onAction, preview, center }: { offer: PublicOffer; tone: "light" | "dark"; onAction?: () => void; preview?: boolean; center?: boolean }) {
  const primary = tone === "dark"
    ? "bg-white text-brand-700 shadow-[0_10px_28px_-12px_rgb(14_18_48/0.6)] hover:bg-brand-50"
    : "bg-brand-600 text-white shadow-[0_10px_28px_-10px_rgb(56_72_224/0.9)] hover:bg-brand-700";
  const secondary = tone === "dark" ? "border border-white/40 text-white hover:bg-white/15" : "border border-line text-ink hover:bg-canvas";
  const base = "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-[15px] font-semibold transition-colors";
  const A = ({ href, className, children }: { href: string; className: string; children: React.ReactNode }) => {
    if (preview) return <span className={className}>{children}</span>;
    return /^https?:/i.test(href)
      ? <a href={href} target="_blank" rel="noopener noreferrer" onClick={onAction} className={className}>{children}</a>
      : <Link href={href} onClick={onAction} className={className}>{children}</Link>;
  };
  return (
    <div className={`flex flex-col gap-2.5 sm:flex-row ${center ? "sm:justify-center" : ""}`}>
      <A href={offer.primaryHref} className={`${base} ${primary}`}>{offer.primaryLabel}<ArrowRight className="h-4 w-4" aria-hidden /></A>
      {offer.secondaryLabel && offer.secondaryHref && <A href={offer.secondaryHref} className={`${base} ${secondary}`}>{offer.secondaryLabel}</A>}
    </div>
  );
}

const Badge = ({ text, tone }: { text: string | null; tone: "light" | "dark" }) => !text ? null : (
  <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.14em] ${tone === "dark" ? "bg-white/12 text-white ring-1 ring-white/20" : "bg-brand-50 text-brand-700"}`}>
    <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${tone === "dark" ? "bg-white" : "bg-brand-500"}`} />{text}
  </span>
);

function Code({ code, tone }: { code: string | null; tone: "light" | "dark" }) {
  if (!code) return null;
  return (
    <p className={`inline-flex items-center gap-2 rounded-xl border border-dashed px-4 py-2 text-[13.5px] ${tone === "dark" ? "border-white/45 text-white/85" : "border-brand-300 text-muted"}`}>
      <Tag className="h-4 w-4" aria-hidden />Use code <span className={`font-mono text-[15px] font-bold tracking-wider ${tone === "dark" ? "text-white" : "text-brand-700"}`}>{code}</span>
    </p>
  );
}

/** Live countdown to the end date. Renders nothing until mounted so server and browser output match. */
function Countdown({ endsAt }: { endsAt: string | null }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (!endsAt) return <p className="flex items-center gap-2 text-[13.5px] text-white/60"><Clock className="h-4 w-4" aria-hidden />Set an end date to show the countdown.</p>;
  const left = Math.max(0, new Date(endsAt).getTime() - (now ?? new Date(endsAt).getTime()));
  const parts: [number, string][] = [[Math.floor(left / 86_400_000), "days"], [Math.floor(left / 3_600_000) % 24, "hours"], [Math.floor(left / 60_000) % 60, "min"], [Math.floor(left / 1000) % 60, "sec"]];
  return (
    <div className="flex gap-2.5" role="timer" aria-label="Time left">
      {parts.map(([n, label]) => (
        <div key={label} className="w-[68px] rounded-2xl bg-white/10 py-3 text-center ring-1 ring-white/15">
          <div className="font-display text-[30px] font-bold leading-none tabular-nums text-white">{now === null ? "--" : String(n).padStart(2, "0")}</div>
          <div className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/60">{label}</div>
        </div>
      ))}
    </div>
  );
}

const Headline = ({ offer, tone, className = "" }: { offer: PublicOffer; tone: "light" | "dark"; className?: string }) => (
  <p id="offer-title" className={`font-display font-bold leading-[1.1] tracking-tight ${tone === "dark" ? "text-white" : "text-ink"} ${className}`}>
    {offer.title}{offer.highlight && <> <span className={tone === "dark" ? "text-brand-200" : "text-brand-600"}>{offer.highlight}</span></>}
  </p>
);

/** "Offer ends 9 January 2027" when an end date is set. */
const Ends = ({ offer, tone, className = "" }: { offer: PublicOffer; tone: "light" | "dark"; className?: string }) => !offer.endsAt ? null : (
  <p className={`flex items-center gap-2 text-[13.5px] font-medium ${tone === "dark" ? "text-white/85" : "text-muted"} ${className}`}>
    <Clock className="h-4 w-4 shrink-0" aria-hidden />Offer ends {new Date(offer.endsAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
  </p>
);

const GRID = "pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:44px_44px]";

/** The card itself (no overlay, no close button). Width is set by the layout it uses. */
export function OfferCard({ offer, onAction, preview }: { offer: PublicOffer; onAction?: () => void; preview?: boolean }) {
  const p = { offer, onAction, preview };

  if (offer.template === "discount") return (
    <div className="relative w-full max-w-[560px] overflow-hidden rounded-3xl bg-brand-600 px-7 py-10 text-center text-white sm:px-12 sm:py-12">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_90%_at_100%_0%,rgb(255_255_255/0.25),transparent_55%),radial-gradient(90%_110%_at_0%_100%,rgb(20_24_82/0.6),transparent_60%)]" />
      <div aria-hidden className={GRID} />
      <div className="relative flex flex-col items-center">
        <Badge text={offer.badge} tone="dark" />
        {offer.bigText && <p className="mt-5 font-display text-[clamp(4.5rem,18vw,7rem)] font-extrabold leading-[0.85] tracking-tighter">{offer.bigText}</p>}
        {offer.bigLabel && <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.2em] text-white/80">{offer.bigLabel}</p>}
        <Headline offer={offer} tone="dark" className="mt-6 text-[24px] sm:text-[28px]" />
        {offer.text && <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/80">{offer.text}</p>}
        {offer.code && <div className="mt-5"><Code code={offer.code} tone="dark" /></div>}
        <Ends offer={offer} tone="dark" className="mt-4" />
        <div className="mt-7 w-full"><Buttons {...p} tone="dark" center /></div>
      </div>
    </div>
  );

  if (offer.template === "minimal") return (
    <div className="relative w-full max-w-[480px] rounded-3xl bg-white px-7 py-9 text-center sm:px-10 sm:py-10">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Megaphone className="h-7 w-7" aria-hidden /></span>
      <div className="mt-5"><Badge text={offer.badge} tone="light" /></div>
      <Headline offer={offer} tone="light" className="mt-4 text-[24px] sm:text-[28px]" />
      {offer.text && <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-muted">{offer.text}</p>}
      <div className="mt-7"><Buttons {...p} tone="light" center /></div>
    </div>
  );

  if (offer.template === "deadline") return (
    <div className="relative w-full max-w-[600px] overflow-hidden rounded-3xl bg-noir-900 px-7 py-10 text-white sm:px-11 sm:py-11">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-brand-500/50 blur-3xl" />
      <div aria-hidden className={GRID} />
      <div className="relative">
        <Badge text={offer.badge} tone="dark" />
        <Headline offer={offer} tone="dark" className="mt-5 text-[26px] sm:text-[32px]" />
        {offer.text && <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/70">{offer.text}</p>}
        <div className="mt-6"><Countdown endsAt={offer.endsAt} /></div>
        {offer.code && <div className="mt-5"><Code code={offer.code} tone="dark" /></div>}
        <div className="mt-7"><Buttons {...p} tone="dark" /></div>
      </div>
    </div>
  );

  if (offer.template === "spotlight") return (
    <div className="relative w-full max-w-[820px] overflow-hidden rounded-3xl bg-white">
      <div className="relative overflow-hidden bg-brand-600 px-7 py-8 text-white sm:px-10 sm:py-9">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(100%_140%_at_100%_0%,rgb(255_255_255/0.22),transparent_55%)]" />
        <div className="relative">
          <Badge text={offer.badge} tone="dark" />
          <Headline offer={offer} tone="dark" className="mt-4 max-w-xl text-[24px] sm:text-[30px]" />
          {offer.text && <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-white/80">{offer.text}</p>}
        </div>
      </div>
      <div className="px-6 py-7 sm:px-10 sm:py-8">
        {offer.bullets.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-3">
            {offer.bullets.map((b, i) => { const Icon = BULLET_ICONS[i % 3]!; return (
              <li key={b.title} className="rounded-2xl border border-line p-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden /></span>
                <span className="mt-3 block text-[15px] font-semibold leading-snug text-ink">{b.title}</span>
                {b.text && <span className="mt-1 block text-[13.5px] leading-snug text-muted">{b.text}</span>}
              </li>
            ); })}
          </ul>
        )}
        <div className="mt-6"><Buttons {...p} tone="light" center /></div>
      </div>
    </div>
  );

  if (offer.template === "festive") return (
    <div className="relative w-full max-w-[600px] overflow-hidden rounded-3xl bg-noir-950 px-7 py-11 text-center text-white sm:px-12 sm:py-12">
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-500/60 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-brand-300/35 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(circle,rgb(255_255_255/0.9)_1.2px,transparent_1.8px),radial-gradient(circle,rgb(150_165_255/0.9)_1.6px,transparent_2.2px)] [background-position:0_0,19px_23px] [background-size:38px_38px,46px_46px]" />
      <div className="relative flex flex-col items-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-white/10 ring-1 ring-white/25"><PartyPopper className="h-7 w-7 text-brand-200" aria-hidden /></span>
        <div className="mt-5"><Badge text={offer.badge} tone="dark" /></div>
        {offer.bigText && <p className="mt-5 bg-gradient-to-b from-white to-brand-300 bg-clip-text font-display text-[clamp(4.5rem,18vw,7rem)] font-extrabold leading-[0.9] tracking-tighter text-transparent">{offer.bigText}</p>}
        {offer.bigLabel && <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.22em] text-white/75">{offer.bigLabel}</p>}
        <Headline offer={offer} tone="dark" className="mt-6 text-[24px] sm:text-[28px]" />
        {offer.text && <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/75">{offer.text}</p>}
        {offer.code && <div className="mt-5"><Code code={offer.code} tone="dark" /></div>}
        <Ends offer={offer} tone="dark" className="mt-4" />
        <div className="mt-7 w-full"><Buttons {...p} tone="dark" center /></div>
      </div>
    </div>
  );

  if (offer.template === "ribbon") return (
    <div className="relative w-full max-w-[540px] overflow-hidden rounded-3xl bg-white px-7 pb-9 pt-16 sm:px-10 sm:pb-10">
      {(offer.bigText || offer.bigLabel) && <div aria-hidden={false} className="absolute -left-[4.5rem] top-8 w-64 -rotate-45 bg-brand-600 py-2 text-center text-[13px] font-bold uppercase tracking-[0.12em] text-white shadow-md">{[offer.bigText, offer.bigLabel].filter(Boolean).join(" ")}</div>}
      <div className="pl-0 sm:pl-6">
        <Badge text={offer.badge} tone="light" />
        <Headline offer={offer} tone="light" className="mt-4 text-[26px] sm:text-[30px]" />
        {offer.text && <p className="mt-3 text-[15px] leading-relaxed text-muted">{offer.text}</p>}
        {offer.code && <div className="mt-5"><Code code={offer.code} tone="light" /></div>}
        <Ends offer={offer} tone="light" className="mt-4" />
        <div className="mt-7"><Buttons {...p} tone="light" /></div>
      </div>
    </div>
  );

  if (offer.template === "ticket") return (
    <div className="relative grid w-full max-w-[680px] overflow-hidden rounded-3xl bg-white md:grid-cols-[1fr_220px]">
      <div className="px-7 py-9 sm:px-9 sm:py-10">
        <Badge text={offer.badge} tone="light" />
        <Headline offer={offer} tone="light" className="mt-4 text-[24px] sm:text-[28px]" />
        {offer.text && <p className="mt-3 text-[15px] leading-relaxed text-muted">{offer.text}</p>}
        {offer.code && <div className="mt-5"><Code code={offer.code} tone="light" /></div>}
        <Ends offer={offer} tone="light" className="mt-4" />
        <div className="mt-7"><Buttons {...p} tone="light" /></div>
      </div>
      <div className="relative order-first flex flex-col items-center justify-center bg-brand-600 px-6 py-8 text-center text-white md:order-none md:border-l-2 md:border-dashed md:border-white/60">
        <Scissors className="absolute left-3 top-3 hidden h-4 w-4 -rotate-90 text-white/70 md:block" aria-hidden />
        {offer.bigText && <p className="font-display text-[64px] font-extrabold leading-[0.9] tracking-tighter">{offer.bigText}</p>}
        {offer.bigLabel && <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-white/85">{offer.bigLabel}</p>}
        <p className="mt-4 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]">Voucher</p>
      </div>
    </div>
  );

  if (offer.template === "glow") return (
    <div className="relative w-full max-w-[600px] rounded-3xl bg-gradient-to-br from-brand-300 via-brand-600 to-noir-900 p-[2px]">
      <div className="relative overflow-hidden rounded-[22px] bg-noir-900 px-7 py-10 text-center text-white sm:px-11 sm:py-11">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-56 w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/45 blur-3xl" />
        <div className="relative flex flex-col items-center">
          <Badge text={offer.badge} tone="dark" />
          <Headline offer={offer} tone="dark" className="mt-5 text-[26px] sm:text-[32px]" />
          {offer.text && <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/70">{offer.text}</p>}
          {(offer.bigText || offer.bigLabel) && (
            <p className="mt-6 inline-flex items-baseline gap-3 rounded-2xl bg-white/[0.07] px-6 py-3 ring-1 ring-white/15">
              {offer.bigText && <span className="font-display text-[44px] font-extrabold leading-none tracking-tight text-brand-200">{offer.bigText}</span>}
              {offer.bigLabel && <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-white/75">{offer.bigLabel}</span>}
            </p>
          )}
          {offer.endsAt && <div className="mt-6"><Countdown endsAt={offer.endsAt} /></div>}
          {offer.code && <div className="mt-5"><Code code={offer.code} tone="dark" /></div>}
          <div className="mt-7 w-full"><Buttons {...p} tone="dark" center /></div>
        </div>
      </div>
    </div>
  );

  if (offer.template === "bigside") return (
    <div className="relative grid w-full max-w-[800px] overflow-hidden rounded-3xl bg-white md:grid-cols-[1.15fr_0.85fr]">
      <div className="px-7 py-9 sm:px-9 sm:py-10">
        <Badge text={offer.badge} tone="light" />
        <Headline offer={offer} tone="light" className="mt-4 text-[26px] sm:text-[30px]" />
        {offer.text && <p className="mt-3 text-[15px] leading-relaxed text-muted">{offer.text}</p>}
        {offer.bullets.length > 0 && (
          <ul className="mt-5 space-y-2.5">
            {offer.bullets.map((b) => <li key={b.title} className="flex gap-2.5 text-[14.5px] leading-snug text-ink"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden /><span><span className="font-semibold">{b.title}</span>{b.text && <span className="text-muted"> {b.text}</span>}</span></li>)}
          </ul>
        )}
        <Ends offer={offer} tone="light" className="mt-5" />
        <div className="mt-7"><Buttons {...p} tone="light" /></div>
      </div>
      <div className="relative order-first flex min-h-[170px] flex-col items-center justify-center overflow-hidden bg-brand-600 px-6 py-8 text-center text-white md:order-none">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20" />
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[170px] w-[170px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10" />
        {offer.bigText && <p className="relative font-display text-[clamp(4rem,12vw,6.5rem)] font-extrabold leading-[0.85] tracking-tighter">{offer.bigText}</p>}
        {offer.bigLabel && <p className="relative mt-3 text-[12.5px] font-semibold uppercase tracking-[0.2em] text-white/85">{offer.bigLabel}</p>}
      </div>
    </div>
  );

  if (offer.template === "checklist") return (
    <div className="relative w-full max-w-[520px] overflow-hidden rounded-3xl bg-white">
      <div className="bg-brand-50 px-7 pb-6 pt-9 sm:px-9">
        <Badge text={offer.badge} tone="light" />
        <Headline offer={offer} tone="light" className="mt-4 text-[24px] sm:text-[28px]" />
        {offer.text && <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{offer.text}</p>}
      </div>
      <div className="px-7 py-7 sm:px-9">
        <ul className="space-y-3.5">
          {offer.bullets.map((b) => (
            <li key={b.title} className="flex gap-3">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-600 text-white"><Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden /></span>
              <span><span className="block text-[15px] font-semibold leading-snug text-ink">{b.title}</span>{b.text && <span className="mt-0.5 block text-[13.5px] leading-snug text-muted">{b.text}</span>}</span>
            </li>
          ))}
        </ul>
        <Ends offer={offer} tone="light" className="mt-5" />
        <div className="mt-6"><Buttons {...p} tone="light" /></div>
      </div>
    </div>
  );

  if (offer.template === "bar") return (
    <div className="relative flex w-full max-w-[940px] flex-col items-center gap-6 overflow-hidden rounded-3xl bg-noir-900 px-7 py-8 text-center text-white md:flex-row md:py-7 md:pl-7 md:pr-16 md:text-left">
      <div aria-hidden className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full bg-brand-500/45 blur-3xl" />
      {offer.bigText && (
        <div className="relative grid shrink-0 place-items-center rounded-2xl bg-brand-600 px-6 py-4">
          <span className="font-display text-[44px] font-extrabold leading-none tracking-tight">{offer.bigText}</span>
          {offer.bigLabel && <span className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/85">{offer.bigLabel}</span>}
        </div>
      )}
      <div className="relative min-w-0 flex-1">
        <Badge text={offer.badge} tone="dark" />
        <Headline offer={offer} tone="dark" className="mt-3 text-[22px] sm:text-[24px]" />
        {offer.text && <p className="mt-2 text-[14.5px] leading-relaxed text-white/70">{offer.text}</p>}
        <Ends offer={offer} tone="dark" className="mt-3 justify-center md:justify-start" />
      </div>
      <div className="relative shrink-0 [&>div]:md:flex-col"><Buttons {...p} tone="dark" /></div>
    </div>
  );

  // "split": navy headline panel on the left, benefits and buttons on the right
  return (
    <div className="relative grid w-full max-w-[860px] overflow-hidden rounded-3xl bg-white md:grid-cols-[0.95fr_1.05fr]">
      <div className="relative overflow-hidden bg-noir-900 px-7 py-8 text-white sm:px-9 sm:py-10">
        <div aria-hidden className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand-500/45 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 h-64 w-64 rounded-full bg-brand-400/25 blur-3xl" />
        <div aria-hidden className={GRID} />
        <div className="relative">
          <Badge text={offer.badge} tone="dark" />
          <p id="offer-title" className="mt-5 font-display text-[30px] font-bold leading-[1.1] tracking-tight sm:text-[36px]">{offer.title}{offer.highlight && <><br /><span className="text-brand-300">{offer.highlight}</span></>}</p>
          {offer.text && <p className="mt-4 max-w-xs text-[14.5px] leading-relaxed text-white/70">{offer.text}</p>}
          {offer.bigText && (
            <div className="mt-7 hidden items-end gap-3 md:flex">
              <span className="font-display text-[84px] font-extrabold leading-[0.8] tracking-tighter">{offer.bigText}</span>
              {offer.bigLabel && <span className="max-w-[7rem] pb-1 text-[13px] font-semibold uppercase leading-tight tracking-[0.14em] text-white/70">{offer.bigLabel}</span>}
            </div>
          )}
        </div>
      </div>
      <div className="px-6 py-7 sm:px-8 sm:py-9">
        {offer.bullets.length > 0 && <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600">What you get</p>}
        <ul className="mt-4 space-y-3">
          {offer.bullets.map((b, i) => { const Icon = BULLET_ICONS[i % 3]!; return (
            <li key={b.title} className="flex gap-3.5 rounded-2xl border border-line p-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" aria-hidden /></span>
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold leading-snug text-ink">{b.title}</span>
                {b.text && <span className="mt-0.5 block text-[13.5px] leading-snug text-muted">{b.text}</span>}
              </span>
            </li>
          ); })}
        </ul>
        <div className="mt-6"><Buttons {...p} tone="light" /></div>
      </div>
    </div>
  );
}
