/* Menu motion (GSAP + ScrollTrigger).

   Title — lines rise out of their masks (shared revealLines).
   Cards — as each row scrolls in, its cards tip up from lying back (3D),
     one after another; the drink drops into its card from above and settles
     with a soft bounce; the name slides up and the price counts up from
     $0.00. Rows play back in reverse if you scroll up past them.
   Hover (desktop, mouse) — the card tilts toward the cursor in 3D, a soft
     light glare follows the cursor, and the drink shifts on its own layer
     (plus the CSS lift), so it reads as standing in front of the card.
   Columns (3-column desktop) — the middle column scrolls a little slower
     than the outer two, so the grid feels layered.
   Button — rises in after the grid (its wrapper moves, not the .btn).
   Reduced motion — nothing runs and no glare is added; static, as in Figma.

   Transforms never collide: .menu-card (li) = column parallax (y) + hover
   tilt (rotationX/Y); .menu-card__inner = entrance; .menu-card__media =
   entrance (yPercent, scale, rotate) + hover depth (x/y); img = CSS hover. */

import { gsap, ScrollTrigger, MQ, EASE_OUT, unit, revealLines } from '../motion.js';

export function initMenu() {
  const section = document.querySelector('.menu');
  if (!section) return;

  const title = section.querySelector('.section-title');
  const cards = [...section.querySelectorAll('.menu-card')];
  const action = section.querySelector('.menu__action'); // wrapper: .btn has its own CSS transform transition
  const u = () => unit(section);

  const mm = gsap.matchMedia();

  /* ---- Entrance ------------------------------------------------------- */
  mm.add(MQ.motion, () => {
    revealLines(title);

    const timelines = new Map(cards.map((card) => {
      const inner = card.querySelector('.menu-card__inner');
      const media = card.querySelector('.menu-card__media');
      const price = card.querySelector('.menu-card__price data');
      const value = Number(price.value);
      const counter = { v: 0 };
      const tl = gsap.timeline({ paused: true, defaults: { ease: EASE_OUT } })
        .fromTo(inner,
          { rotationX: -38, y: 140, opacity: 0, transformPerspective: 1400, transformOrigin: '50% 100%' },
          { rotationX: 0, y: 0, opacity: 1, duration: 1.3 }, 0)
        .fromTo(media,
          { yPercent: -55, scale: 0.86, rotate: -6, opacity: 0 },
          { yPercent: 0, scale: 1, rotate: 0, opacity: 1, duration: 1.2, ease: 'back.out(1.5)' }, 0.25)
        .from(card.querySelector('.menu-card__name'), { y: 26, opacity: 0, duration: 0.8 }, 0.55)
        .from(price, { y: 26, opacity: 0, duration: 0.8 }, 0.62)
        .fromTo(counter, { v: 0 }, {
          v: value, duration: 1, ease: 'power2.out',
          onUpdate: () => { price.textContent = `$${counter.v.toFixed(2)}`; },
        }, 0.62);
      return [card, tl];
    }));

    ScrollTrigger.batch(cards, {
      start: 'top 88%',
      onEnter: (batch) => batch.forEach((card, i) => gsap.delayedCall(i * 0.14, () => timelines.get(card).play())),
      onLeaveBack: (batch) => batch.forEach((card) => timelines.get(card).reverse()),
    });

    gsap.from(action, {
      y: 40, opacity: 0, duration: 0.9, ease: EASE_OUT,
      scrollTrigger: { trigger: action, start: 'top 95%', toggleActions: 'play none none reverse' },
    });

    return () => {
      // leave the exact prices in place
      cards.forEach((card) => {
        const price = card.querySelector('.menu-card__price data');
        price.textContent = `$${Number(price.value).toFixed(2)}`;
      });
    };
  });

  /* ---- Hover: 3D tilt + glare + drink depth (desktop, mouse) ------------ */
  mm.add(`${MQ.motion} and ${MQ.desktop} and (pointer: fine)`, () => {
    const cleanups = cards.map((card) => {
      const inner = card.querySelector('.menu-card__inner');
      const media = card.querySelector('.menu-card__media');
      const glare = document.createElement('span');
      glare.className = 'menu-card__glare';
      glare.setAttribute('aria-hidden', 'true');
      inner.append(glare);

      gsap.set(card, { transformPerspective: 1000 });
      const to = (target, prop) => gsap.quickTo(target, prop, { duration: 0.6, ease: 'power3.out' });
      const rx = to(card, 'rotationX');
      const ry = to(card, 'rotationY');
      const mx = to(media, 'x');
      const my = to(media, 'y');

      const move = (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;  // -0.5 … 0.5
        const py = (e.clientY - r.top) / r.height - 0.5;
        rx(-py * 10); ry(px * 12);
        mx(px * 18 * u()); my(py * 12 * u());
        glare.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
        glare.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
      };
      const enter = () => gsap.to(glare, { opacity: 1, duration: 0.4 });
      const leave = () => {
        rx(0); ry(0); mx(0); my(0);
        gsap.to(glare, { opacity: 0, duration: 0.5 });
      };
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerenter', enter);
      card.addEventListener('pointerleave', leave);
      return () => {
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerenter', enter);
        card.removeEventListener('pointerleave', leave);
        glare.remove();
      };
    });
    return () => cleanups.forEach((c) => c());
  });

  /* ---- Columns: middle column moves at its own speed (3 columns) -------- */
  mm.add(`${MQ.motion} and (min-width: 1200px)`, () => {
    const middle = cards.filter((_, i) => i % 3 === 1);
    gsap.fromTo(middle, { y: () => 70 * u() }, {
      y: () => -70 * u(), ease: 'none',
      scrollTrigger: { trigger: section.querySelector('.menu__grid'), start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });
}
