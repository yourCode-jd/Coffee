/* Branch motion (GSAP + ScrollTrigger).

   Title — lines rise out of their masks (shared revealLines).
   Cards — as the grid scrolls in, the two cards swing in from the sides in
     3D and meet (stacked layout: each rises as it arrives). Each photo
     opens like a window from its centre while the picture settles from a
     close zoom, then a band of light sweeps across it. The name rises out of
     its mask; button, address, divider (drawn top-down) and hours follow.
     Reverses if you scroll back up past it.
   Photos — gentle parallax inside their frame while scrolling.
   Columns (2-column layout) — the right card scrolls a little slower than
     the left, so the pair feels layered.
   Hover (desktop, mouse) — the card tilts toward the cursor in 3D with a
     soft glare (plus the CSS photo zoom and shadow).
   Reduced motion — nothing runs and no sheen or glare is added; static, as
     in Figma.

   Transforms never collide: li = column parallax (y) + hover tilt
   (rotationX/Y); .branch-card = entrance; .branch-card__media = clip
   reveal; picture = entrance zoom (scale) + parallax (yPercent); img = CSS
   hover zoom. */

import { gsap, MQ, EASE_OUT, unit, revealLines } from '../motion.js';

export function initBranch() {
  const section = document.querySelector('.branch');
  if (!section) return;

  const title = section.querySelector('.section-title');
  const grid = section.querySelector('.branch__grid');
  const items = [...grid.children];
  const cards = [...section.querySelectorAll('.branch-card')];
  const u = () => unit(section);

  const mm = gsap.matchMedia();

  /* ---- Entrance + photo parallax --------------------------------------- */
  mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
    const { motion, desktop } = ctx.conditions;
    if (!motion) return;

    revealLines(title);

    const sheens = cards.map((card, i) => {
      const media = card.querySelector('.branch-card__media');
      const picture = media.querySelector('picture');
      const q = (s) => card.querySelectorAll(s);
      const side = i % 2 ? 1 : -1;

      const sheen = document.createElement('span');
      sheen.className = 'branch-card__sheen';
      sheen.setAttribute('aria-hidden', 'true');
      media.append(sheen);
      gsap.set(sheen, { xPercent: -120 });

      const card3d = desktop
        ? { x: () => side * 120 * u(), rotationY: -side * 22, rotationZ: side * 2, transformPerspective: 1600, transformOrigin: side < 0 ? '0% 50%' : '100% 50%' }
        : { y: 100 };

      gsap.timeline({
        delay: desktop ? i * 0.12 : 0,
        defaults: { ease: EASE_OUT },
        scrollTrigger: { trigger: desktop ? grid : card, start: 'top 85%', toggleActions: 'play none none reverse' },
      })
        .from(card, { ...card3d, opacity: 0, duration: 1.4 }, 0)
        .fromTo(media, { clipPath: 'inset(0% 50% 0% 50% round 16px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.3, ease: 'power3.inOut' }, 0.2)
        .fromTo(picture, { scale: 1.45 }, { scale: 1.12, duration: 1.8, ease: 'power3.out' }, 0.2)
        .to(sheen, { xPercent: 120, duration: 1.2, ease: 'power2.inOut' }, 1.05)
        .from(q('.branch-card__name'), { yPercent: 100, clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9 }, 0.75)
        .from(q('.branch-card__head .btn'), { opacity: 0, duration: 0.8 }, 0.9) // fade only: .btn has a CSS transform transition
        .from(q('.branch-card__address > span:not(.branch-card__divider)'), { y: 16, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.95)
        .from(q('.branch-card__divider'), { scaleY: 0, duration: 0.7 }, 1.05)
        .from(q('.branch-card__hours > span'), { y: 16, opacity: 0, duration: 0.7, stagger: 0.08 }, 1.1);

      // Parallax inside the photo frame (picture held at 1.12, so ±5% never shows an edge)
      gsap.fromTo(picture, { yPercent: -5 }, {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
      });
      return sheen;
    });

    return () => {
      sheens.forEach((s) => s.remove());
      gsap.set(cards.map((c) => c.querySelector('.branch-card__name')), { clearProps: 'clipPath' });
    };
  });

  /* ---- Columns: right card at its own speed (2 columns) --------------- */
  mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
    gsap.fromTo(items[1], { y: () => 50 * u() }, {
      y: () => -50 * u(), ease: 'none',
      scrollTrigger: { trigger: grid, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });

  /* ---- Hover: 3D tilt + glare (desktop, mouse) ------------------------ */
  mm.add(`${MQ.motion} and ${MQ.desktop} and (pointer: fine)`, () => {
    const cleanups = items.map((item) => {
      const card = item.querySelector('.branch-card');
      const glare = document.createElement('span');
      glare.className = 'branch-card__glare';
      glare.setAttribute('aria-hidden', 'true');
      card.append(glare);
      gsap.set(item, { transformPerspective: 1200 });
      const to = (prop) => gsap.quickTo(item, prop, { duration: 0.7, ease: 'power3.out' });
      const rx = to('rotationX');
      const ry = to('rotationY');
      const move = (e) => {
        const r = item.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        rx(-py * 6); ry(px * 8);
        glare.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
        glare.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
      };
      const enter = () => gsap.to(glare, { opacity: 1, duration: 0.4 });
      const leave = () => { rx(0); ry(0); gsap.to(glare, { opacity: 0, duration: 0.5 }); };
      item.addEventListener('pointermove', move);
      item.addEventListener('pointerenter', enter);
      item.addEventListener('pointerleave', leave);
      return () => {
        item.removeEventListener('pointermove', move);
        item.removeEventListener('pointerenter', enter);
        item.removeEventListener('pointerleave', leave);
        glare.remove();
      };
    });
    return () => cleanups.forEach((c) => c());
  });

}
