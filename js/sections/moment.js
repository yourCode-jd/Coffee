/* Coffee moment motion (GSAP + ScrollTrigger).

   Based on the Figma concept "Coffee moment (Expand)" 50:693: the six photos
   start stacked in the middle as a collage (exact Expand positions, as
   offsets from their Home positions) and fan out to the Home layout as you
   scroll, while the "COFFEE!" mark builds up in the space they leave:
   splashes burst out, the beans wordmark scales up, the cup drops in.

   ≥1024px — the section pins (when its centre reaches the viewport centre)
             for one viewport of scroll while the fan-out scrubs.
   768–1023 — same fan-out, scrubbed while scrolling, no pin.
   <768     — stacked layout: the mark pops in and photos rise in pairs.
   Reduced motion — nothing runs; the Home layout is shown, as in Figma.

   Transforms never collide: the fan-out moves .moment__photo / .moment__piece;
   imgs only carry static flips. */

import { gsap, ScrollTrigger, MQ, EASE_OUT, unit, revealLines } from '../motion.js';

/* Expand (50:693) − Home (50:468) position, per photo, in Figma px */
const COLLAGE = {
  1: { x: 251, y: 170, r: -4 },
  2: { x: -29, y: 270, r: 3 },
  3: { x: -309, y: 170, r: 5 },
  4: { x: 309, y: -94, r: -3 },
  5: { x: 29, y: -174, r: 2 },
  6: { x: -241, y: -94, r: 4 },
};

export function initMoment() {
  const section = document.querySelector('.moment');
  if (!section) return;

  const $ = (s) => section.querySelector(s);
  const title = $('.moment__title');
  const stage = $('.moment__stage');
  const photos = [...section.querySelectorAll('.moment__photo')];
  const splashes = [$('.moment__splash--left'), $('.moment__splash--right')];
  const word = $('.moment__word');
  const cup = $('.moment__cup');
  const u = () => unit(section);

  /* Fan-out timeline (duration 1): collage → Home, then the mark builds */
  const fanOut = (scrollTrigger) => {
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger });
    photos.forEach((photo, i) => {
      const c = COLLAGE[i + 1];
      tl.fromTo(photo,
        { x: () => c.x * u(), y: () => c.y * u(), rotate: c.r },
        { x: 0, y: 0, rotate: 0, duration: 0.7 }, i * 0.04);
    });
    tl.fromTo(word, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' }, 0.4)
      .fromTo(splashes, { scale: 0, rotate: (k) => (k ? 30 : -30), opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }, 0.5)
      .fromTo(cup, { y: () => -160 * u(), rotate: -20, opacity: 0 },
        { y: 0, rotate: 0, opacity: 1, duration: 0.4, ease: 'bounce.out' }, 0.6);
    return tl;
  };

  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => { revealLines(title); });

  mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
    fanOut({
      trigger: stage,
      start: 'center center',
      end: '+=100%',
      pin: section,
      scrub: 1,
      invalidateOnRefresh: true,
    });
  });

  mm.add(`${MQ.motion} and (min-width: 768px) and (max-width: 1023px)`, () => {
    fanOut({ trigger: stage, start: 'top 40%', end: 'center 45%', scrub: 1, invalidateOnRefresh: true });
  });

  mm.add(`${MQ.motion} and (max-width: 767px)`, () => {
    gsap.timeline({ scrollTrigger: { trigger: $('.moment__mark'), start: 'top 85%', toggleActions: 'play none none reverse' } })
      .from(word, { scale: 0.3, opacity: 0, duration: 0.8, ease: 'back.out(1.6)' })
      .from(splashes, { scale: 0, opacity: 0, duration: 0.7, ease: EASE_OUT }, 0.2)
      .from(cup, { y: -80, opacity: 0, duration: 0.8, ease: 'bounce.out' }, 0.3);
    ScrollTrigger.batch(photos, {
      start: 'top 90%',
      onEnter: (batch) => gsap.fromTo(batch, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: EASE_OUT, stagger: 0.12, overwrite: true }),
      onLeaveBack: (batch) => gsap.to(batch, { y: 60, opacity: 0, duration: 0.4, overwrite: true }),
    });
    gsap.set(photos, { y: 60, opacity: 0 });
  });
}
