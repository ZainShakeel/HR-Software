/** One-off CSS for the marketing site (reveal fade, tour progress, range slider). Rendered once by the marketing layout. */
const CSS = `
.mk { color-scheme: light; }
.mk ::selection { background: rgba(56,72,224,.18); }
.mk-dark :focus-visible { outline-color: #fff; }

/* Scroll reveal: a short rise and fade once the element is observed; --d staggers siblings. */
[data-reveal] { opacity: 0; transform: translate3d(0, 14px, 0); transition: opacity .6s cubic-bezier(.2,.7,.2,1), transform .6s cubic-bezier(.2,.7,.2,1); transition-delay: var(--d, 0ms); }
[data-reveal][data-in] { opacity: 1; transform: none; }

/* Navy surfaces: layered light for the hero, a quieter version for other dark sections */
.mk-hero-bg { background: radial-gradient(ellipse 75% 55% at 50% -8%, rgba(56,72,224,.6), transparent 70%), radial-gradient(ellipse 45% 35% at 88% 38%, rgba(111,135,251,.14), transparent 70%), radial-gradient(ellipse 60% 30% at 50% 100%, rgba(76,99,240,.35), transparent 75%), #0e1230; }
.mk-navy { background: radial-gradient(ellipse 60% 55% at 88% 0%, rgba(56,72,224,.42), transparent 70%), radial-gradient(ellipse 40% 40% at 0% 100%, rgba(76,99,240,.12), transparent 70%), #0e1230; }
.mk-navy-left { background: radial-gradient(ellipse 58% 55% at 6% 4%, rgba(56,72,224,.4), transparent 70%), radial-gradient(ellipse 40% 40% at 100% 100%, rgba(76,99,240,.12), transparent 70%), #0e1230; }
.mk-navy, .mk-navy-left { position: relative; isolation: isolate; }
.mk-navy::before, .mk-navy-left::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; background-image: linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px); background-size: 64px 64px; -webkit-mask-image: radial-gradient(ellipse 65% 70% at 88% 0%, #000 10%, transparent 72%); mask-image: radial-gradient(ellipse 65% 70% at 88% 0%, #000 10%, transparent 72%); }
.mk-navy-left::before { -webkit-mask-image: radial-gradient(ellipse 65% 70% at 6% 4%, #000 10%, transparent 72%); mask-image: radial-gradient(ellipse 65% 70% at 6% 4%, #000 10%, transparent 72%); }
/* Light sections: white with a soft blue wash in one corner */
.mk-wash { background: radial-gradient(ellipse 55% 34% at 100% 38%, rgba(76,99,240,.11), transparent 72%), #fff; }
.mk-wash-alt { background: radial-gradient(ellipse 55% 34% at 0% 40%, rgba(76,99,240,.11), transparent 72%), #fff; }
/* Glass card for navy sections, gradient hairline, growing timeline line */
.mk-glass-dark { background: rgba(255,255,255,.045); border: 1px solid rgba(255,255,255,.1); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); transition: border-color .3s ease, background-color .3s ease, transform .3s cubic-bezier(.2,.7,.2,1); }
.mk-glass-dark:hover { border-color: rgba(154,176,255,.5); background: rgba(255,255,255,.07); }
.mk-hair { height: 1px; background: linear-gradient(90deg, rgba(76,99,240,.45), rgba(76,99,240,.08) 70%, transparent); }
.mk-line[data-reveal] { opacity: 1; transform: scaleY(0); transform-origin: top; transition: transform 2s cubic-bezier(.3,.6,.2,1); }
.mk-line[data-reveal][data-in] { transform: scaleY(1); }
/* Pulse ring drawn on a pseudo-element and animated with transform/opacity only, so it runs on the compositor
   (animating box-shadow repainted on every frame). */
.mk-dot::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: 0 0 0 2px rgba(154,176,255,.55); animation: mk-dot 2.6s ease-out infinite; pointer-events: none; }
@keyframes mk-dot { from { transform: scale(1); opacity: 1; } to { transform: scale(2.4); opacity: 0; } }
/* Sections far below the first screen are laid out and painted only when the visitor gets near them. */
.mk main > section:nth-of-type(n+3) { content-visibility: auto; contain-intrinsic-size: auto 900px; }
.mk-grid-dark { background-image: linear-gradient(rgba(255,255,255,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.055) 1px, transparent 1px); background-size: 64px 64px; -webkit-mask-image: radial-gradient(ellipse 72% 62% at 50% 22%, #000 18%, transparent 76%); mask-image: radial-gradient(ellipse 72% 62% at 50% 22%, #000 18%, transparent 76%); }
.mk-arcs { background-image: repeating-radial-gradient(circle at 50% 100%, transparent 0 139px, rgba(255,255,255,.07) 139px 140px); -webkit-mask-image: linear-gradient(to top, #000, transparent 85%); mask-image: linear-gradient(to top, #000, transparent 85%); }

/* Hero showcase: tilted glass window, travelling border beam, self-drawing chart, parallax cards */
@property --mk-beam { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
.mk-stage { perspective: 1700px; --mx: 0; --my: 0; }
.mk-tilt { transform-origin: 50% 100%; will-change: transform; }
.mk-window { position: relative; border-radius: 24px; padding: 1.5px; background: linear-gradient(180deg, rgba(255,255,255,.28), rgba(255,255,255,.07) 40%, rgba(255,255,255,.12)); }
.mk-window::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; pointer-events: none; background: conic-gradient(from var(--mk-beam), transparent 0 62%, rgba(111,135,251,.25) 72%, #9ab0ff 84%, #fff 89%, rgba(154,176,255,.3) 93%, transparent 97%); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: mk-beam 9s linear infinite; }
@keyframes mk-beam { to { --mk-beam: 360deg; } }
.mk-window-body { border-radius: 22.5px; background: linear-gradient(180deg, rgba(27,34,84,.94), rgba(14,18,48,.96)); box-shadow: inset 0 1px 0 rgba(255,255,255,.14), inset 0 0 80px rgba(76,99,240,.12); -webkit-backdrop-filter: blur(18px); backdrop-filter: blur(18px); }
.mk-tile { background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.09); box-shadow: inset 0 1px 0 rgba(255,255,255,.07); }
.mk-glass-card { background: rgba(29,36,86,.88); border: 1px solid rgba(255,255,255,.16); box-shadow: inset 0 1px 0 rgba(255,255,255,.14), 0 24px 50px -20px rgba(8,10,32,.75); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); }
.mk-depth { transform: translate3d(calc(var(--mx) * var(--depth, 10px)), calc(var(--my) * var(--depth, 10px)), 0); transition: transform .5s cubic-bezier(.2,.7,.2,1); }
.mk-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: mk-draw 2.4s cubic-bezier(.4,0,.2,1) .7s forwards; }
@keyframes mk-draw { to { stroke-dashoffset: 0; } }
.mk-area { opacity: 0; animation: mk-fade-in 1.2s ease 1.9s forwards; }
.mk-end { opacity: 0; animation: mk-fade-in .5s ease 2.9s forwards; }
.mk-slide-in { opacity: 0; animation: mk-slide-in .7s cubic-bezier(.2,.8,.2,1) 1.5s forwards; }
@keyframes mk-slide-in { from { opacity: 0; transform: translate3d(24px, 0, 0); } to { opacity: 1; transform: none; } }
@media (max-width: 640px) { .mk-tilt { transform: none !important; } }

/* Header mega menus: panel entrance and staggered items */
.mk-panel { opacity: 0; visibility: hidden; transform: translate3d(0, -8px, 0) scale(.985); transform-origin: 50% 0; transition: opacity .2s ease-out, transform .2s ease-out, visibility 0s linear .2s; pointer-events: none; }
.mk-panel[data-open] { opacity: 1; visibility: visible; transform: none; transition: opacity .2s ease-out, transform .2s ease-out, visibility 0s; pointer-events: auto; }
.mk-panel[data-open] .mk-st { animation: mk-st .32s cubic-bezier(.2,.7,.2,1) both; animation-delay: calc(var(--i, 0) * 28ms + 40ms); }
@keyframes mk-st { from { opacity: 0; transform: translate3d(0, 6px, 0); } to { opacity: 1; transform: none; } }
.mk-acc { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .3s cubic-bezier(.2,.7,.2,1); }
.mk-acc[data-open] { grid-template-rows: 1fr; }
.mk-acc > div { overflow: hidden; min-height: 0; }

/* Buttons, cards, floating panels */
.mk-cta-glow { box-shadow: 0 1px 0 rgba(255,255,255,.18) inset, 0 12px 32px -10px rgba(76,99,240,.85); }
.mk-shadow { box-shadow: 0 1px 2px rgba(21,26,51,.03), 0 16px 40px -24px rgba(21,26,51,.18); }
.mk-lift { transition: transform .3s cubic-bezier(.2,.7,.2,1), box-shadow .3s ease, border-color .3s ease; }
.mk-lift:hover { transform: translateY(-4px); box-shadow: 0 2px 4px rgba(21,26,51,.04), 0 24px 48px -22px rgba(56,72,224,.35); }
@media (min-width: 1024px) {
  .mk-float { animation: mk-float 7s ease-in-out infinite; }
  .mk-float-slow { animation: mk-float 9s ease-in-out -3s infinite; }
}
@keyframes mk-float { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -8px, 0); } }

/* Product tour progress and small state changes */
.mk-progress { transform-origin: left; animation: mk-progress 6s linear forwards; }
@keyframes mk-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.mk-fade-in { animation: mk-fade-in .25s ease both; }
@keyframes mk-fade-in { from { opacity: 0; } to { opacity: 1; } }

/* Range slider */
.mk-range { -webkit-appearance: none; appearance: none; width: 100%; height: 44px; background: transparent; cursor: pointer; }
.mk-range::-webkit-slider-runnable-track { height: 6px; border-radius: 6px; background: linear-gradient(90deg, #3848e0 var(--p, 0%), #e4e6eb var(--p, 0%)); }
.mk-range::-moz-range-track { height: 6px; border-radius: 6px; background: #e4e6eb; }
.mk-range::-moz-range-progress { height: 6px; border-radius: 6px; background: #3848e0; }
.mk-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 26px; height: 26px; margin-top: -10px; border-radius: 50%; background: #fff; border: 2px solid #3848e0; box-shadow: 0 4px 12px rgba(56,72,224,.35); }
.mk-range::-moz-range-thumb { width: 22px; height: 22px; border-radius: 50%; background: #fff; border: 2px solid #3848e0; box-shadow: 0 1px 3px rgba(21,26,51,.2); }

.mk input[type=number]::-webkit-outer-spin-button, .mk input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.mk input[type=number] { -moz-appearance: textfield; appearance: textfield; }

.mk-noscroll::-webkit-scrollbar { display: none; }
.mk-noscroll { scrollbar-width: none; }
.mk details > summary { list-style: none; }
.mk details > summary::-webkit-details-marker { display: none; }

@media (prefers-reduced-motion: reduce) {
  [data-reveal] { opacity: 1; transform: none; }
  .mk-lift:hover { transform: none; }
  .mk-panel { transform: none; }
  .mk-panel[data-open] .mk-st { animation: none; }
  .mk-acc { transition: none; }
  .mk-line[data-reveal] { transform: none; }
  .mk-tilt { transform: none !important; }
  .mk-draw { stroke-dashoffset: 0; }
  .mk-area, .mk-end, .mk-slide-in { opacity: 1; }
  .mk-depth { transform: none; }
}
`;

export function MarketingStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
