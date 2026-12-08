/* Blog motion (GSAP + ScrollTrigger).

   Title — lines rise out of their masks (shared revealLines).
   Cards — as the row scrolls in, the cards rise one after another, each
     tipping up from lying back in 3D (a wave across the row; stacked
     layout: a straight rise). In each card
     the photo opens on a diagonal while the picture settles from a close
     zoom, then a band of light sweeps across it; the category, divider
     (drawn top-down) and date follow, and the title rises out of its mask.
     Reverses if you scroll back up past it.
   Photos — gentle parallax inside their frame while scrolling.
   Columns (3-column layout) — the middle card scrolls a little slower than
     the outer two, so the row feels layered.
   Hover (desktop, mouse) — the card tilts toward the cursor in 3D with a
     soft glare (plus the CSS photo zoom and shadow).
   Reduced motion — nothing runs and no sheen or glare is added; static, as
     in Figma.

   Transforms never collide: li = column parallax (y) + hover tilt
   (rotationX/Y); .blog-card = entrance; .blog-card__media = clip reveal;
   picture = entrance zoom (scale) + parallax (yPercent); img = CSS hover
   zoom. */

import { gsap, MQ, EASE_OUT, unit, revealLines } from '../motion.js';

export function initBlog() {
  const section = document.querySelector('.blog');
  if (!section) return;

  const grid = section.querySelector('.blog__grid');
  const items = [...grid.children];
  const cards = [...section.querySelectorAll('.blog-card')];
  const u = () => unit(section);

  const mm = gsap.matchMedia();

  /* ---- Entrance + photo parallax --------------------------------------- */
  mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
    const { motion, desktop } = ctx.conditions;
    if (!motion) return;

    revealLines(section.querySelector('.section-title'));

    const sheens = cards.map((card, i) => {
      const media = card.querySelector('.blog-card__media');
      const picture = media.querySelector('picture');
      const q = (s) => card.querySelectorAll(s);

      const sheen = document.createElement('span');
      sheen.className = 'blog-card__sheen';
      sheen.setAttribute('aria-hidden', 'true');
      media.append(sheen);
      gsap.set(sheen, { xPercent: -120 });

      gsap.timeline({
        delay: desktop ? i * 0.16 : 0,
        defaults: { ease: EASE_OUT },
        // one row on desktop: all cards start together, staggered
        scrollTrigger: { trigger: desktop ? grid : card, start: 'top 85%', toggleActions: 'play none none reverse' },
      })
        // desktop: lying back in 3D; stacked layout: a straight rise (a tall
        // single card tipped in 3D would sweep over the title above it)
        .from(card, desktop
          ? { y: 120, rotationX: 30, opacity: 0, transformPerspective: 1400, transformOrigin: '50% 100%', duration: 1.3 }
          : { y: 90, opacity: 0, duration: 1.1 }, 0)
        .fromTo(media,
          // a triangle grows from the bottom-left corner: its long edge
          // sweeps diagonally across until it clears the top-right corner
          { clipPath: 'polygon(0% 100%, 0% 100%, 0% 100%)' },
          { clipPath: 'polygon(0% -100%, 200% 100%, 0% 100%)', duration: 1.2, ease: 'power3.inOut' }, 0.15)
        .fromTo(picture, { scale: 1.45 }, { scale: 1.12, duration: 1.7, ease: 'power3.out' }, 0.15)
        .to(sheen, { xPercent: 120, duration: 1.2, ease: 'power2.inOut' }, 0.95)
        .from(q('.blog-card__meta > :not(.blog-card__divider)'), { y: 14, opacity: 0, duration: 0.7, stagger: 0.12 }, 0.7)
        .from(q('.blog-card__divider'), { scaleY: 0, duration: 0.6 }, 0.8)
        .from(q('.blog-card__title'), { yPercent: 60, clipPath: 'inset(0% 0% 100% 0%)', duration: 1 }, 0.85);

      // Parallax inside the photo frame (picture held at 1.12, so ±5% never shows an edge)
      gsap.fromTo(picture, { yPercent: -5 }, {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
      });
      return sheen;
    });

    return () => {
      sheens.forEach((s) => s.remove());
      gsap.set(cards.flatMap((c) => [c.querySelector('.blog-card__media'), c.querySelector('.blog-card__title')]), { clearProps: 'clipPath' });
    };
  });

  /* ---- Columns: middle card at its own speed (3 columns) -------------- */
  mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
    gsap.fromTo(items[1], { y: () => 50 * u() }, {
      y: () => -50 * u(), ease: 'none',
      scrollTrigger: { trigger: grid, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });

  /* ---- Hover: 3D tilt + glare (desktop, mouse) ------------------------ */
  mm.add(`${MQ.motion} and ${MQ.desktop} and (pointer: fine)`, () => {
    const cleanups = items.map((item) => {
      const card = item.querySelector('.blog-card');
      const glare = document.createElement('span');
      glare.className = 'blog-card__glare';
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
        rx(-py * 7); ry(px * 9);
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
