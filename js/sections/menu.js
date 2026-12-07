/* Menu motion (GSAP + ScrollTrigger).

   Title — lines rise out of their masks (shared revealLines).
   Cards — as each row scrolls in, its cards rise one after another; inside
   each card the drink pops up from below with a slight spin, then the name
   and price slide in. Rows play back in reverse if you scroll up past them.
   Button — rises in after the grid (its wrapper moves, not the .btn).
   Reduced motion — nothing runs; the section is static, as in Figma.

   Transforms never collide: the card entrance animates .menu-card__inner,
   the drink entrance .menu-card__media, the CSS hover lift the img. */

import { gsap, ScrollTrigger, MQ, EASE_OUT, revealLines } from '../motion.js';

export function initMenu() {
  const section = document.querySelector('.menu');
  if (!section) return;

  const title = section.querySelector('.section-title');
  const cards = [...section.querySelectorAll('.menu-card')];
  const action = section.querySelector('.menu__action'); // wrapper: .btn has its own CSS transform transition

  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    revealLines(title);

    // One paused timeline per card: played as its row scrolls in (staggered
    // left → right within the batch), reversed if you scroll back up past it.
    const timelines = new Map(cards.map((card) => [card, gsap.timeline({ paused: true, defaults: { ease: EASE_OUT } })
      .from(card.querySelector('.menu-card__inner'), { y: 120, opacity: 0, scale: 0.94, duration: 1.1 }, 0)
      .from(card.querySelector('.menu-card__media'), { yPercent: 30, scale: 0.7, rotate: -10, opacity: 0, duration: 1.2 }, 0.2)
      .from(card.querySelectorAll('.menu-card__body > *'), { y: 24, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.45)]));

    ScrollTrigger.batch(cards, {
      start: 'top 88%',
      onEnter: (batch) => batch.forEach((card, i) => gsap.delayedCall(i * 0.14, () => timelines.get(card).play())),
      onLeaveBack: (batch) => batch.forEach((card) => timelines.get(card).reverse()),
    });

    gsap.from(action, {
      y: 40, opacity: 0, duration: 0.9, ease: EASE_OUT,
      scrollTrigger: { trigger: action, start: 'top 95%', toggleActions: 'play none none reverse' },
    });
  });
}
