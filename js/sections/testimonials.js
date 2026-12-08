/* Testimonials motion (GSAP + ScrollTrigger) — V1 wooden tray.

   Title — lines rise out of their masks (shared revealLines).
   Tray — as it scrolls in, it is lowered into place in 3D (tipped back,
     then settling upright). The splashes burst out from behind it, a band
     of light sweeps across the wood (masked to the tray's shape), the gold
     quote mark spins in, the quote's words come into focus in reading
     order (blur → sharp) and the name and role slide up. Reverses if you
     scroll back up past it.
   Splashes — drift outward and turn with scroll and slosh gently while on
     screen, both hinged on the edge hidden behind the tray, so the edge
     where the Figma crop cuts the liquid never shows.
   Pointer (desktop, mouse) — the tray turns slightly toward the cursor and
     the quote floats above the wood (depth).
   Reduced motion — nothing runs and no light layer is added; static, as in
     Figma.

   Transforms never collide: .testi__art = scroll drift (x, y, rotate) +
   slosh (scaleX/Y, skewX); .testi__media = entrance; .testi__board =
   entrance (y, rotationX, scale) + pointer turn (rotationY); .testi__quote =
   pointer depth (x, y) — the tray itself stays put so the masked light
   stays aligned with it; quote parts = entrance; imgs keep
   their static CSS flips. */

import { gsap, ScrollTrigger, MQ, EASE_OUT, unit, revealLines } from '../motion.js';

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
  const tray = $('.testi__tray');
  const trayImg = tray.querySelector('img');
  const quote = $('.testi__quote');
  const text = $('.testi__text p');
  const splashes = [$('.testi__splash--left'), $('.testi__splash--right')];
  const u = () => unit(section);

  const mm = gsap.matchMedia();

  mm.add({ motion: MQ.motion, wide: '(min-width: 768px)' }, (ctx) => {
    const { motion, wide } = ctx.conditions;
    if (!motion) return;

    revealLines(title);
    const words = splitWords(text);

    // Light layer, masked to the tray image the browser actually loaded
    const sheen = document.createElement('div');
    sheen.className = 'testi__sheen';
    sheen.setAttribute('aria-hidden', 'true');
    tray.after(sheen);
    const setMask = () => {
      if (trayImg.currentSrc) sheen.style.setProperty('--tray-mask', `url("${trayImg.currentSrc}")`);
    };
    setMask();
    trayImg.addEventListener('load', setMask);

    gsap.timeline({
      defaults: { ease: EASE_OUT },
      scrollTrigger: { trigger: board, start: 'top 85%', toggleActions: 'play none none reverse' },
    })
      .from(board, wide
        ? { y: () => 160 * u(), rotationX: 48, scale: 0.9, opacity: 0, transformPerspective: 1600, transformOrigin: '50% 100%', duration: 1.6 }
        : { y: 100, scale: 0.95, opacity: 0, duration: 1.2 }, 0)
      .from(splashes.map((s) => s.querySelector('.testi__media')), {
        scale: 0.2, opacity: 0, filter: 'blur(10px)', duration: 1.3, clearProps: 'filter',
        x: (i) => (i ? -200 : 200) * u(), rotate: (i) => (i ? -30 : 30),
      }, 0.35)
      .fromTo(sheen, { '--sheen-x': '-110%' }, { '--sheen-x': '110%', duration: 1.6, ease: 'power2.inOut' }, 0.8)
      .from($('.testi__mark'), { scale: 0, rotate: -180, opacity: 0, duration: 1, ease: 'back.out(2)' }, 0.6)
      .from(words, {
        yPercent: 70, opacity: 0, filter: wide ? 'blur(8px)' : 'none',
        duration: 0.8, stagger: 0.025, clearProps: 'filter',
      }, 0.75)
      .from([$('.testi__name'), $('.testi__role')], { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 }, 1.4);

    // Splashes: drift outward + turn with scroll, slosh while on screen —
    // hinged on the cut edge behind the tray (left splash is mirrored, so
    // its cut edge is on its right)
    const loops = splashes.map((splash, i) => {
      const dir = i ? 1 : -1;
      gsap.set(splash, { transformOrigin: i ? '0% 55%' : '100% 55%' });
      gsap.fromTo(splash, { x: 0, y: () => 40 * u(), rotate: 0 }, {
        x: () => 40 * dir * u(), y: () => -50 * u(), rotate: 8 * dir, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true },
      });
      return gsap.to(splash, {
        scaleX: 1.05, scaleY: 0.96, skewX: 3 * dir, duration: 2.4, ease: 'sine.inOut',
        yoyo: true, repeat: -1, delay: i * 0.7, paused: true,
      });
    });
    const idle = ScrollTrigger.create({
      trigger: section, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => loops.forEach((l) => (st.isActive ? l.play() : l.pause())),
    });

    return () => {
      loops.forEach((l) => l.kill()); idle.kill();
      trayImg.removeEventListener('load', setMask);
      sheen.remove();
    };
  });

  /* ---- Pointer: tray turns, quote floats above it (desktop, mouse) ----- */
  mm.add(`${MQ.motion} and ${MQ.desktop} and (pointer: fine)`, () => {
    gsap.set(board, { transformPerspective: 1600 });
    const q = (t, p, d = 1.2) => gsap.quickTo(t, p, { duration: d, ease: 'power3.out' });
    const ry = q(board, 'rotationY');
    const qx = q(quote, 'x'); const qy = q(quote, 'y');
    const move = (e) => {
      const r = board.getBoundingClientRect();
      const nx = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2));
      const ny = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2));
      const k = u();
      ry(nx * 5);
      qx(nx * 10 * k); qy(ny * 8 * k);
    };
    const leave = () => { ry(0); qx(0); qy(0); };
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', leave);
    return () => {
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
    };
  });
}
