/* Branch motion (GSAP + ScrollTrigger).

   Title — lines rise out of their masks (shared revealLines).
   Cards — as each card scrolls in: the card rises, the photo is unveiled
     bottom-up (clip-path), then the name, button,
     address, divider (drawn top-down) and hours follow one by one.
     Reverses if you scroll back up past it.
   Photos — gentle parallax inside their frame while scrolling.
   Reduced motion — nothing runs; the section is static, as in Figma.

   Transforms never collide: entrance on .branch-card / .branch-card__media,
   parallax on picture, CSS hover zoom on img. */

import { gsap, MQ, EASE_OUT, revealLines } from '../motion.js';

export function initBranch() {
  const section = document.querySelector('.branch');
  if (!section) return;

  const title = section.querySelector('.section-title');
  const cards = [...section.querySelectorAll('.branch-card')];

  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    revealLines(title);

    cards.forEach((card, i) => {
      const media = card.querySelector('.branch-card__media');
      const picture = media.querySelector('picture');
      const q = (s) => card.querySelectorAll(s);

      gsap.timeline({
        delay: i * 0.15,
        defaults: { ease: EASE_OUT },
        scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none reverse' },
      })
        .from(card, { y: 100, opacity: 0, duration: 1.1 }, 0)
        .fromTo(media, { clipPath: 'inset(100% 0% 0% 0% round 16px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.3, ease: 'power3.inOut' }, 0.15)
        .from(q('.branch-card__name'), { y: 30, opacity: 0, duration: 0.8 }, 0.7)
        .from(q('.branch-card__head .btn'), { opacity: 0, duration: 0.8 }, 0.8) // fade only: .btn has a CSS transform transition
        .from(q('.branch-card__address > span:not(.branch-card__divider)'), { y: 16, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.9)
        .from(q('.branch-card__divider'), { scaleY: 0, duration: 0.7 }, 1.0)
        .from(q('.branch-card__hours > span'), { y: 16, opacity: 0, duration: 0.7, stagger: 0.08 }, 1.05);

      // Parallax inside the photo frame (picture is oversized slightly)
      gsap.fromTo(picture, { yPercent: -6, scale: 1.12 }, {
        yPercent: 6, scale: 1.12, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  });
}
