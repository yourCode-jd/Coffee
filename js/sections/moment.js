/* Coffee moment motion (GSAP + ScrollTrigger).

   Based on the Figma concept "Coffee moment (Expand)" 50:693: the six photos
   start stacked in the middle as a collage (exact Expand positions, as
   offsets from their Home positions) and fan out to the Home layout as you
   scroll. While they spread they open up in depth: each lifts with a soft
   shadow and its picture settles from a close zoom, as if a camera pulls
   back. Then the "COFFEE!" mark builds in the space they leave: the beans
   wordmark wipes open from its centre and comes into focus, the splashes
   burst out, the cup drops in with a bounce and coffee beans burst out of
   it into the gaps between the photos.

   ≥1024px — the section pins (when its centre reaches the viewport centre)
             for one viewport of scroll while the fan-out scrubs.
   768–1023 — same fan-out, scrubbed while scrolling, no pin.
   ≥768    — afterwards the pictures drift inside their frames with scroll;
             splashes slosh, the cup bobs and beans float while on screen.
   <768    — stacked layout: the mark builds and photos open up in pairs.
   Hover (desktop, mouse) — a photo tilts toward the cursor in 3D with a
             soft glare.
   Reduced motion — nothing runs and no beans or glare are added; the Home
   layout is shown, as in Figma.

   Transforms never collide: .moment__photo = fan-out (x, y, rotate, scale)
   + hover tilt (rotationX/Y); picture = scroll drift; photo img = zoom.
   .moment__piece = build-up; splash/cup picture = idle loops; imgs keep
   their static CSS flips. .moment__bean = burst; bean img = float. */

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

/* Beans in the mark's 668 × 308 box: [x, y, size, rotation, depth], each in
   a gap between the photos (frame x = 386 + x, y = 747 + y). */
const BEANS = [
  [100, -34, 30, -30, 1], [540, -30, 36, 25, 2], [-92, 168, 42, 15, 2],
  [700, 150, 34, -40, 2], [228, 326, 26, 50, 1], [440, 318, 32, -15, 2],
];
const CUP_CENTRE = { x: 334, y: 252 };
// same shape at both ends so GSAP can interpolate (k = composition unit)
const shadow = (k, a) => `0px ${40 * k}px ${70 * k}px ${-28 * k}px rgba(40, 20, 10, ${a})`;
const rand = gsap.utils.random;

function makeBean([x, y, s, r, depth]) {
  const bean = document.createElement('div');
  bean.className = 'moment__bean';
  bean.dataset.depth = depth;
  bean.style.cssText = `--x:${x};--y:${y};--s:${s};--r:${r}deg`;
  const sizes = `(min-width: 1920px) ${Math.round(s * 1.34)}px, ${(s / 14.4).toFixed(2)}vw`;
  bean.innerHTML = `<picture>
    <source type="image/avif" srcset="assets/images/shared/bean-64.avif 64w, assets/images/shared/bean-128.avif 128w" sizes="${sizes}">
    <img src="assets/images/shared/bean-64.webp" srcset="assets/images/shared/bean-64.webp 64w, assets/images/shared/bean-128.webp 128w" sizes="${sizes}" width="64" height="66" alt="" loading="lazy" decoding="async">
  </picture>`;
  return bean;
}

export function initMoment() {
  const section = document.querySelector('.moment');
  if (!section) return;

  const $ = (s) => section.querySelector(s);
  const title = $('.moment__title');
  const stage = $('.moment__stage');
  const mark = $('.moment__mark');
  const photos = [...section.querySelectorAll('.moment__photo')];
  const pictures = photos.map((p) => p.querySelector('picture'));
  const photoImgs = photos.map((p) => p.querySelector('img'));
  const splashes = [$('.moment__splash--left'), $('.moment__splash--right')];
  const word = $('.moment__word');
  const cup = $('.moment__cup');
  const u = () => unit(section);

  /* Fan-out timeline (duration 1): collage → Home, then the mark builds */
  const fanOut = (scrollTrigger, beans) => {
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger });
    photos.forEach((photo, i) => {
      const c = COLLAGE[i + 1];
      const at = i * 0.04;
      tl.fromTo(photo,
        { x: () => c.x * u(), y: () => c.y * u(), rotate: c.r, scale: 0.94 },
        { x: 0, y: 0, rotate: 0, scale: 1, duration: 0.7 }, at)
        // lifts off the stack mid-spread, settles flat as in Figma
        .fromTo(photo, { boxShadow: () => shadow(u(), 0.45) }, { boxShadow: () => shadow(u(), 0), duration: 0.3, ease: 'power1.in' }, at + 0.4)
        .fromTo(photoImgs[i], { scale: 1.3 }, { scale: 1.08, duration: 0.75, ease: 'power2.out' }, at);
    });
    tl.fromTo(word,
      { clipPath: 'inset(0% 50% 0% 50%)', scale: 0.6, filter: 'blur(12px)' },
      { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, filter: 'blur(0px)', duration: 0.4, ease: 'power3.out' }, 0.4)
      .fromTo(splashes, { scale: 0, rotate: (k) => (k ? 35 : -35), opacity: 0 },
        { scale: 1, rotate: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.8)' }, 0.5)
      .fromTo(cup, { y: () => -180 * u(), rotate: -25, opacity: 0 },
        { y: 0, rotate: 0, opacity: 1, duration: 0.35, ease: 'bounce.out' }, 0.58)
      .fromTo(beans, {
        // start inside the cup, then fly out to their gaps
        x: (i) => (CUP_CENTRE.x - BEANS[i][0] - BEANS[i][2] / 2) * u(),
        y: (i) => (CUP_CENTRE.y - BEANS[i][1] - BEANS[i][2] / 2) * u(),
        scale: 0.2, rotation: () => rand(-360, 360), opacity: 0,
      }, {
        x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.3, ease: 'power3.out', stagger: 0.025,
      }, 0.72);
    return tl;
  };

  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => { revealLines(title); });

  /* ---- Collage layouts (≥768px): beans, fan-out, drift, idle ----------- */
  mm.add({
    motion: MQ.motion, desktop: MQ.desktop, tablet: '(min-width: 768px) and (max-width: 1023px)',
  }, (ctx) => {
    const { motion, desktop, tablet } = ctx.conditions;
    if (!motion || (!desktop && !tablet)) return;

    const beans = BEANS.map(makeBean);
    beans.forEach((b) => mark.append(b));

    fanOut(desktop
      ? { trigger: stage, start: 'center center', end: '+=100%', pin: section, scrub: 1, invalidateOnRefresh: true }
      : { trigger: stage, start: 'top 40%', end: 'center 45%', scrub: 1, invalidateOnRefresh: true }, beans);

    // Pictures drift inside their frames (the img is zoomed to 1.08, so
    // ±3% never shows an edge); the middle column against the outer ones
    gsap.fromTo(pictures, { yPercent: (i) => (i % 3 === 1 ? 3 : -3) }, {
      yPercent: (i) => (i % 3 === 1 ? -3 : 3), ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
    });

    // Idle while on screen: splashes slosh, the cup bobs, beans float
    const loops = [
      ...splashes.map((s, k) => gsap.to(s.querySelector('picture'), {
        scaleX: 1.05, scaleY: 0.96, skewX: k ? 3 : -3, rotate: k ? 2 : -2,
        transformOrigin: k ? '0% 60%' : '100% 60%',
        duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: k * 0.6, paused: true,
      })),
      gsap.to(cup.querySelector('picture'), { y: () => -8 * u(), rotate: 4, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }),
      ...beans.map((b) => gsap.to(b.querySelector('img'), {
        y: () => rand(-10, 10) * u(), rotation: rand(-25, 25),
        duration: rand(2.2, 4), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: rand(0, 1.2), paused: true,
      })),
    ];
    const idle = ScrollTrigger.create({
      trigger: section, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => loops.forEach((l) => (st.isActive ? l.play() : l.pause())),
    });

    return () => {
      loops.forEach((l) => l.kill()); idle.kill();
      beans.forEach((b) => b.remove());
      gsap.set([...photos, word], { clearProps: 'boxShadow,filter,clipPath' });
    };
  });

  /* ---- Stacked layout (<768px) ----------------------------------------- */
  mm.add(`${MQ.motion} and (max-width: 767px)`, () => {
    gsap.timeline({ scrollTrigger: { trigger: mark, start: 'top 85%', toggleActions: 'play none none reverse' } })
      .from(word, { clipPath: 'inset(0% 50% 0% 50%)', scale: 0.6, duration: 0.9, ease: EASE_OUT, clearProps: 'clipPath' })
      .from(splashes, { scale: 0, rotate: (k) => (k ? 35 : -35), opacity: 0, duration: 0.8, ease: 'back.out(1.8)' }, 0.2)
      .from(cup, { y: -80, opacity: 0, duration: 0.8, ease: 'bounce.out' }, 0.35);
    // photos open from the bottom edge while their picture settles
    gsap.set(photos, { clipPath: 'inset(100% 0% 0% 0%)', y: 40 });
    gsap.set(photoImgs, { scale: 1.3 });
    ScrollTrigger.batch(photos, {
      start: 'top 92%',
      onEnter: (batch) => {
        gsap.to(batch, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.1, ease: EASE_OUT, stagger: 0.12, overwrite: true });
        gsap.to(batch.map((p) => p.querySelector('img')), { scale: 1, duration: 1.4, ease: EASE_OUT, stagger: 0.12, overwrite: true });
      },
      onLeaveBack: (batch) => {
        gsap.to(batch, { clipPath: 'inset(100% 0% 0% 0%)', y: 40, duration: 0.4, overwrite: true });
        gsap.to(batch.map((p) => p.querySelector('img')), { scale: 1.3, duration: 0.4, overwrite: true });
      },
    });
    return () => gsap.set(photos, { clearProps: 'clipPath' });
  });

  /* ---- Hover: 3D tilt + glare (desktop, mouse) ------------------------ */
  mm.add(`${MQ.motion} and ${MQ.desktop} and (pointer: fine)`, () => {
    const cleanups = photos.map((photo) => {
      const glare = document.createElement('span');
      glare.className = 'moment__glare';
      glare.setAttribute('aria-hidden', 'true');
      photo.append(glare);
      gsap.set(photo, { transformPerspective: 1000 });
      const to = (prop) => gsap.quickTo(photo, prop, { duration: 0.6, ease: 'power3.out' });
      const rx = to('rotationX');
      const ry = to('rotationY');
      const move = (e) => {
        const r = photo.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        rx(-py * 9); ry(px * 11);
        glare.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
        glare.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
      };
      const enter = () => gsap.to(glare, { opacity: 1, duration: 0.4 });
      const leave = () => { rx(0); ry(0); gsap.to(glare, { opacity: 0, duration: 0.5 }); };
      photo.addEventListener('pointermove', move);
      photo.addEventListener('pointerenter', enter);
      photo.addEventListener('pointerleave', leave);
      return () => {
        photo.removeEventListener('pointermove', move);
        photo.removeEventListener('pointerenter', enter);
        photo.removeEventListener('pointerleave', leave);
        glare.remove();
      };
    });
    return () => cleanups.forEach((c) => c());
  });
}
