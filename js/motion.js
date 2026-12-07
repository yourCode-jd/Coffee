/* Shared motion helpers. GSAP, ScrollTrigger and Lenis are vendored
   (js/vendor) and loaded as deferred classic scripts before main.js. */

export const gsap = window.gsap;
export const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);

/* Motion tokens (mirror css/tokens.css --ease-out / --ease-in-out) */
export const EASE_OUT = 'expo.out';
export const EASE_IN_OUT = 'power3.inOut';

/* gsap.matchMedia conditions shared by every section */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  desktop: '(min-width: 1024px)',
};

/* Composition unit — same as CSS --u: 1u = 1 Figma px at 1440. */
export const unit = (el) => Math.max(0.5, Math.min(el.clientWidth, 1920) / 1440);

/* Resolves when the page loader reaches a stage ('reveal' | 'complete').
   Resolves immediately if it already happened (or there is no loader). */
export function whenLoader(stage) {
  const root = document.documentElement;
  const done = stage === 'reveal'
    ? root.classList.contains('is-revealed')
    : !document.querySelector('[data-loader]');
  return done
    ? Promise.resolve()
    : new Promise((resolve) => document.addEventListener(`loader:${stage}`, resolve, { once: true }));
}

/* Stroke "draw-on" for an SVG path (ribbon bands). */
export function drawPath(path, vars = {}) {
  const len = path.getTotalLength();
  return gsap.fromTo(path,
    { strokeDasharray: len, strokeDashoffset: len },
    { strokeDashoffset: 0, duration: 1.6, ease: EASE_IN_OUT, clearProps: 'strokeDasharray,strokeDashoffset', ...vars });
}

/* Section titles (.section-title): each line rises out of its own mask when
   the title scrolls into view, and drops back if you scroll up past it. */
export function revealLines(title, vars = {}) {
  const inners = title.querySelectorAll('.section-title__line > span');
  return gsap.fromTo(inners, { yPercent: 110, rotate: 4 }, {
    yPercent: 0, rotate: 0, duration: 1, ease: EASE_OUT, stagger: 0.12,
    scrollTrigger: { trigger: title, start: 'top 85%', toggleActions: 'play none none reverse' },
    ...vars,
  });
}
