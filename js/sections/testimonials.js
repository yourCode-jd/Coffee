/* Testimonials motion (GSAP + ScrollTrigger) — V1 wooden tray.

   Title — lines rise out of their masks (shared revealLines).
   Tray — rises and settles from a slight tilt as it scrolls in; then the
     gold quote mark pops in, the quote's words rise in reading order, and
     the name and role slide up. Reverses if you scroll back up past it.
   Splashes — burst out from behind the tray, then drift outward and rotate
     with scroll.
   Reduced motion — nothing runs; the section is static, as in Figma.

   Transforms never collide: scroll drift on .testi__art, entrance on
   .testi__media / .testi__board / quote parts, static flips on imgs. */

import { gsap, MQ, EASE_OUT, unit, revealLines } from '../motion.js';

/* Wrap each word in <span class="testi__word">; spaces stay as text nodes
   so the quote reads the same to assistive tech. (Same approach as About.) */
function splitWords(el) {
  if (el.querySelector('.testi__word')) return [...el.querySelectorAll('.testi__word')];
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  words.forEach((w, i) => {
    const span = document.createElement('span');
    span.className = 'testi__word';
    span.textContent = w;
    el.append(span);
    if (i < words.length - 1) el.append(' ');
  });
  return [...el.querySelectorAll('.testi__word')];
}

export function initTestimonials() {
  const section = document.querySelector('.testi');
  if (!section) return;

  const $ = (s) => section.querySelector(s);
  const title = $('.testi__title');
  const board = $('.testi__board');
  const text = $('.testi__text p');
  const splashes = [$('.testi__splash--left'), $('.testi__splash--right')];
  const u = () => unit(section);

  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    revealLines(title);
    const words = splitWords(text);

    gsap.timeline({
      defaults: { ease: EASE_OUT },
      scrollTrigger: { trigger: board, start: 'top 85%', toggleActions: 'play none none reverse' },
    })
      .from(board, { y: 140, rotate: -3, scale: 0.92, opacity: 0, duration: 1.3 }, 0)
      .from(splashes.map((s) => s.querySelector('.testi__media')), {
        scale: 0.2, opacity: 0, duration: 1.2,
        x: (i) => (i ? -200 : 200) * u(), rotate: (i) => (i ? -30 : 30),
      }, 0.3)
      .from($('.testi__mark'), { scale: 0, rotate: -90, opacity: 0, duration: 0.9, ease: 'back.out(2)' }, 0.6)
      .from(words, { yPercent: 80, opacity: 0, duration: 0.7, stagger: 0.025 }, 0.75)
      .from([$('.testi__name'), $('.testi__role')], { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 }, 1.4);

    // Splashes drift outward and rotate with scroll
    splashes.forEach((splash, i) => {
      const dir = i ? 1 : -1;
      gsap.fromTo(splash, { x: 0, y: () => 40 * u(), rotate: 0 }, {
        x: () => 50 * dir * u(), y: () => -50 * u(), rotate: 8 * dir, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true },
      });
    });
  });
}
