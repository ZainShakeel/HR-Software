/** One-off CSS for the marketing site (keyframes, reveal states, patterns). Rendered once by the marketing layout. */
const CSS = `
.mk { color-scheme: dark; }
.mk :focus-visible { outline: 2px solid #d4b676; outline-offset: 3px; }
.mk ::selection { background: rgba(212,182,118,.35); }

/* Scroll reveal: elements start slightly lowered and fade in once observed. */
[data-reveal] { opacity: 0; transform: translate3d(0, 22px, 0); transition: opacity .9s cubic-bezier(.2,.7,.2,1), transform .9s cubic-bezier(.2,.7,.2,1); transition-delay: var(--d, 0ms); }
[data-reveal][data-in] { opacity: 1; transform: none; }
[data-reveal]:not([data-in]) .mk-bar { transform: scaleY(0); }
.mk-bar { transform-origin: bottom; transition: transform 1s cubic-bezier(.2,.7,.2,1); transition-delay: var(--bd, 0ms); }

/* Gold primary button and gold text */
.mk-gold { background: linear-gradient(135deg, #f1e3bf 0%, #d4b676 46%, #c19a52 100%); box-shadow: 0 1px 0 rgba(255,255,255,.45) inset, 0 10px 30px -12px rgba(212,182,118,.55); transition: transform .25s ease, box-shadow .25s ease, filter .25s ease; }
.mk-gold:hover { transform: translateY(-1px); filter: brightness(1.05); box-shadow: 0 1px 0 rgba(255,255,255,.5) inset, 0 16px 36px -12px rgba(212,182,118,.7); }
.mk-gold-text { background: linear-gradient(120deg, #f1e3bf, #d4b676 55%, #c19a52); -webkit-background-clip: text; background-clip: text; color: transparent; }

/* Fine grid and line patterns */
.mk-grid { background-image: linear-gradient(rgba(248,245,238,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(248,245,238,.045) 1px, transparent 1px); background-size: 56px 56px; -webkit-mask-image: radial-gradient(ellipse 75% 65% at 50% 30%, #000 30%, transparent 78%); mask-image: radial-gradient(ellipse 75% 65% at 50% 30%, #000 30%, transparent 78%); }
.mk-lines { background-image: repeating-linear-gradient(90deg, rgba(7,26,20,.05) 0 1px, transparent 1px 88px); }

/* Glass cards and pointer-following glow */
.mk-glass { background: linear-gradient(180deg, rgba(248,245,238,.065), rgba(248,245,238,.03)); border: 1px solid rgba(248,245,238,.1); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); }
[data-glow] { position: relative; isolation: isolate; }
[data-glow]::before { content: ""; position: absolute; inset: 0; border-radius: inherit; z-index: -1; opacity: 0; transition: opacity .35s ease; pointer-events: none; background: radial-gradient(340px circle at var(--mx, 50%) var(--my, 0%), rgba(212,182,118,.16), transparent 62%); }
[data-glow]:hover::before, [data-glow]:focus-visible::before { opacity: 1; }
.mk-lift { transition: transform .35s cubic-bezier(.2,.7,.2,1), border-color .35s ease, box-shadow .35s ease; }
.mk-lift:hover { transform: translateY(-3px); }

/* Marquee */
.mk-marquee { display: flex; width: max-content; animation: mk-marquee 46s linear infinite; }
.mk-marquee-wrap:hover .mk-marquee { animation-play-state: paused; }
.mk-fade-x { -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); }
@keyframes mk-marquee { to { transform: translate3d(-50%, 0, 0); } }

/* Floating panels, progress, pulses */
@media (min-width: 1024px) {
  .mk-float { animation: mk-float 7s ease-in-out infinite; }
  .mk-float-slow { animation: mk-float 9s ease-in-out -3s infinite; }
}
@keyframes mk-float { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -9px, 0); } }
.mk-progress { transform-origin: left; animation: mk-progress 6s linear forwards; }
@keyframes mk-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.mk-pulse { animation: mk-pulse 2.2s ease-out infinite; }
@keyframes mk-pulse { 0% { box-shadow: 0 0 0 0 rgba(51,165,119,.55); } 100% { box-shadow: 0 0 0 9px rgba(51,165,119,0); } }
.mk-pop { animation: mk-pop .45s cubic-bezier(.2,.9,.3,1.3); }
@keyframes mk-pop { from { transform: scale(.82); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.mk-fade-in { animation: mk-fade-in .5s ease both; }
@keyframes mk-fade-in { from { opacity: 0; transform: translate3d(0, 8px, 0); } to { opacity: 1; transform: none; } }

/* Range slider */
.mk-range { -webkit-appearance: none; appearance: none; width: 100%; height: 44px; background: transparent; cursor: pointer; }
.mk-range::-webkit-slider-runnable-track { height: 4px; border-radius: 4px; background: linear-gradient(90deg, #d4b676 var(--p, 0%), rgba(248,245,238,.16) var(--p, 0%)); }
.mk-range::-moz-range-track { height: 4px; border-radius: 4px; background: rgba(248,245,238,.16); }
.mk-range::-moz-range-progress { height: 4px; border-radius: 4px; background: #d4b676; }
.mk-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 24px; height: 24px; margin-top: -10px; border-radius: 50%; background: linear-gradient(135deg, #f1e3bf, #c19a52); border: 2px solid #04100c; box-shadow: 0 0 0 1px rgba(212,182,118,.6), 0 6px 16px rgba(0,0,0,.45); }
.mk-range::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; background: linear-gradient(135deg, #f1e3bf, #c19a52); border: 2px solid #04100c; box-shadow: 0 0 0 1px rgba(212,182,118,.6); }
.mk input[type=number]::-webkit-outer-spin-button, .mk input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.mk input[type=number] { -moz-appearance: textfield; appearance: textfield; }

.mk-noscroll::-webkit-scrollbar { display: none; }
.mk-noscroll { scrollbar-width: none; }
.mk details > summary { list-style: none; }
.mk details > summary::-webkit-details-marker { display: none; }

@media (prefers-reduced-motion: reduce) {
  [data-reveal] { opacity: 1; transform: none; }
  [data-reveal]:not([data-in]) .mk-bar { transform: none; }
  .mk-gold:hover, .mk-lift:hover { transform: none; }
}
`;

export function MarketingStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
