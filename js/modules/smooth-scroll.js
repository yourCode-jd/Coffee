/* Lenis smooth scroll, driven by GSAP's ticker and synced with ScrollTrigger.
   - Paused while the loader runs and while the mobile menu is open.
   - In-page anchor links scroll smoothly and move focus to the target.
   - Reduced motion: native scrolling, anchors still move focus. */

import { gsap, ScrollTrigger, whenLoader } from '../motion.js';

export function initSmoothScroll() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lenis = !reduced && window.Lenis ? new window.Lenis({ lerp: 0.1, smoothWheel: true }) : null;

  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    lenis.stop();
    whenLoader('complete').then(() => {
      lenis.start();
      ScrollTrigger.refresh();
    });
    document.addEventListener('menu:toggle', (e) => (e.detail.open ? lenis.stop() : lenis.start()));
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    const target = hash.length > 1 && document.getElementById(hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: 'auto' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    history.pushState(null, '', hash);
  });

  return lenis;
}
