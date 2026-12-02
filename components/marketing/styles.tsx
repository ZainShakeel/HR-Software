/** One-off CSS for the marketing site (reveal fade, tour progress, range slider). Rendered once by the marketing layout. */
const CSS = `
.mk { color-scheme: light; }
.mk ::selection { background: rgba(56,72,224,.18); }
.mk-dark :focus-visible { outline-color: #fff; }

/* Scroll reveal: a short fade once the element is observed. */
[data-reveal] { opacity: 0; transition: opacity .35s ease; }
[data-reveal][data-in] { opacity: 1; }

/* Product tour progress and small state changes */
.mk-progress { transform-origin: left; animation: mk-progress 6s linear forwards; }
@keyframes mk-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.mk-fade-in { animation: mk-fade-in .25s ease both; }
@keyframes mk-fade-in { from { opacity: 0; } to { opacity: 1; } }

/* Range slider */
.mk-range { -webkit-appearance: none; appearance: none; width: 100%; height: 44px; background: transparent; cursor: pointer; }
.mk-range::-webkit-slider-runnable-track { height: 4px; border-radius: 4px; background: linear-gradient(90deg, #3848e0 var(--p, 0%), #e4e6eb var(--p, 0%)); }
.mk-range::-moz-range-track { height: 4px; border-radius: 4px; background: #e4e6eb; }
.mk-range::-moz-range-progress { height: 4px; border-radius: 4px; background: #3848e0; }
.mk-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 20px; height: 20px; margin-top: -8px; border-radius: 50%; background: #fff; border: 2px solid #3848e0; box-shadow: 0 1px 3px rgba(21,26,51,.2); }
.mk-range::-moz-range-thumb { width: 16px; height: 16px; border-radius: 50%; background: #fff; border: 2px solid #3848e0; box-shadow: 0 1px 3px rgba(21,26,51,.2); }

.mk-noscroll::-webkit-scrollbar { display: none; }
.mk-noscroll { scrollbar-width: none; }
.mk details > summary { list-style: none; }
.mk details > summary::-webkit-details-marker { display: none; }

@media (prefers-reduced-motion: reduce) {
  [data-reveal] { opacity: 1; }
}
`;

export function MarketingStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
