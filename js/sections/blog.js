/* Blog motion (GSAP + ScrollTrigger).

   Title — lines rise out of their masks (shared revealLines).
   Cards — as the row scrolls in, the cards rise one after another; in each
     the photo is unveiled bottom-up (clip-path), then the category, divider
     (drawn top-down), date and title follow. Reverses if you scroll back up.
   Photos — gentle parallax inside their frame while scrolling.
   Reduced motion — nothing runs; the section is static, as in Figma.

   Transforms never collide: entrance on .blog-card / .blog-card__media and
   the text, parallax on picture, CSS hover zoom on img. */

import { gsap, MQ, EASE_OUT, revealLines } from '../motion.js';

export function initBlog() {
  const section = document.querySelector('.blog');
  if (!section) return;

  const cards = [...section.querySelectorAll('.blog-card')];

  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    revealLines(section.querySelector('.section-title'));

    cards.forEach((card, i) => {
      const media = card.querySelector('.blog-card__media');
      const picture = media.querySelector('picture');
      const q = (s) => card.querySelectorAll(s);

      gsap.timeline({
        delay: i * 0.14,
        defaults: { ease: EASE_OUT },
        scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none reverse' },
      })
        .from(card, { y: 100, opacity: 0, duration: 1.1 }, 0)
        .fromTo(media, { clipPath: 'inset(100% 0% 0% 0% round 16px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.2, ease: 'power3.inOut' }, 0.15)
        .from(q('.blog-card__meta > :not(.blog-card__divider)'), { y: 14, opacity: 0, duration: 0.7, stagger: 0.12 }, 0.75)
        .from(q('.blog-card__divider'), { scaleY: 0, duration: 0.6 }, 0.85)
        .from(q('.blog-card__title'), { y: 24, opacity: 0, duration: 0.9 }, 0.9);

      gsap.fromTo(picture, { yPercent: -6, scale: 1.12 }, {
        yPercent: 6, scale: 1.12, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  });
}
