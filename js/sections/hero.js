/* Hero + header motion (GSAP + ScrollTrigger).

   Intro — chained to the loader:
     loader:reveal   → the title assembles letter by letter: each character
                       flips up from below (3D rotateX) from the centre out.
     loader:complete → a warm light blooms behind the cup → the centre cup
                       rises → the side cups swing in and settle → coffee
                       beans burst out from behind the cup to their places in
                       three depth planes → splashes burst in from a blur →
                       ribbon draws on → header items drop in.  (≈1.8s)
   Idle — beans float, each on its own slow rhythm, while the hero is on screen.
   Pointer (desktop, mouse) — every layer shifts by its depth, so the scene
     reads as 3D: near beans and splashes move most, far beans least.
   Scroll —
     ≥1024px: the hero pins for most of a viewport while a "camera dolly-in"
              scrubs: the title breaks apart letter by letter and drifts up,
              and the cups regroup into a balanced trio shot — the centre cup
              grows toward you (still cropped by the frame, as in Figma), the
              side cups close in behind it fanned outward, the splashes swing
              in behind their shoulders, near beans rush past the camera and
              the light swells.
     <1024px: no pin — layered parallax (title lifts, cups sink, beans drift
              at their depth speed).
   Reduced motion — nothing runs and no motion layers are added: the hero is
     exactly the static Figma frame.

   Transforms never collide:
     .hero__art   — scroll motion          .hero__media — intro (x/yPercent,
     rotate, scale) + pointer (x/y)        img — static flips
     .hero__bean  — scroll                 .hero__bean-inner — intro + pointer
     bean img     — idle float             .hero__char — scroll scatter
     .hero__char-in — intro flip */

import { gsap, ScrollTrigger, MQ, EASE_OUT, unit, whenLoader, drawPath } from '../motion.js';

/* Floating beans, in Figma frame px (1440 × 900): [x, y, size, rotation, depth].
   Depth 1 = far (small, soft), 2 = mid, 3 = near (big, out of focus).
   Placed around the composition so none covers the title. */
const BEANS = [
  [250, 120, 28, -20, 1], [1180, 110, 24, 35, 1], [520, 470, 22, 60, 1], [1010, 520, 26, -50, 1],
  [395, 92, 46, 25, 2], [990, 66, 42, -35, 2], [118, 640, 50, 70, 2], [1290, 610, 48, -15, 2],
  [205, 770, 96, -30, 3], [1215, 765, 104, 40, 3], [1325, 140, 80, 15, 3],
];
const BEAN_ASPECT = 563 / 544;
const CUP_CENTRE = { x: 720, y: 640 }; // where the beans burst from
const DEPTH_POINTER = { 1: 8, 2: 18, 3: 38 };   // px (u) of pointer shift
const DEPTH_SCROLL = { 1: 70, 2: 170, 3: 900 }; // px (u) of rise in the scroll scene: far/mid stay in frame, near rush past

const rand = gsap.utils.random;

function makeBean([x, y, s, r, depth]) {
  const bean = document.createElement('div');
  bean.className = 'hero__bean';
  bean.dataset.depth = depth;
  bean.setAttribute('aria-hidden', 'true');
  bean.style.cssText = `--x:${x};--y:${y};--s:${s};--r:${r}deg`;
  // --u bottoms out at 0.5px below 720px and tops out at 1920px
  const sizes = `(max-width: 720px) ${Math.round(s * 0.5)}px, (min-width: 1920px) ${Math.round(s * 1.34)}px, ${(s / 14.4).toFixed(2)}vw`;
  bean.innerHTML = `<div class="hero__bean-inner"><picture>
    <source type="image/avif" srcset="assets/images/shared/bean-64.avif 64w, assets/images/shared/bean-128.avif 128w, assets/images/shared/bean-192.avif 192w" sizes="${sizes}">
    <img src="assets/images/shared/bean-64.webp" srcset="assets/images/shared/bean-64.webp 64w, assets/images/shared/bean-128.webp 128w, assets/images/shared/bean-192.webp 192w" sizes="${sizes}" width="64" height="66" alt="" decoding="async">
  </picture></div>`;
  return bean;
}

/* Split each title line into characters (outer span for scroll, inner for
   the intro). Screen readers get the plain text from a hidden copy. */
function splitTitle(title) {
  const original = title.innerHTML;
  const label = document.createElement('span');
  label.className = 'visually-hidden';
  label.textContent = title.textContent.replace(/\s+/g, ' ').trim();
  title.querySelectorAll('.hero__line-inner').forEach((line) => {
    const text = line.textContent;
    line.textContent = '';
    for (const ch of text) {
      if (ch === ' ') { line.append(' '); continue; }
      const c = document.createElement('span');
      c.className = 'hero__char';
      c.innerHTML = '<span class="hero__char-in"></span>';
      c.firstChild.textContent = ch;
      c.firstChild.style.display = 'inline-block';
      line.append(c);
    }
    line.parentElement.setAttribute('aria-hidden', 'true');
  });
  title.prepend(label);
  return () => { title.innerHTML = original; };
}

export function initHero() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const $ = (s, root = hero) => root.querySelector(s);
  const $$ = (s, root = hero) => [...root.querySelectorAll(s)];
  const header = document.querySelector('.site-header');
  const stage = $('.hero__stage');
  const u = () => unit(hero);

  const el = {
    title: $('.hero__title'),
    cupC: $('.hero__cup--center'),
    cupL: $('.hero__cup--left'),
    cupR: $('.hero__cup--right'),
    ribbon: $('.hero__ribbon'),
    band: $('.hero__ribbon .ribbon__band'),
    text: $('.hero__ribbon .ribbon__text'),
    splashL: $('.hero__splash--left'),
    splashR: $('.hero__splash--right'),
    headerItems: header ? [
      $('.logo', header),
      ...$$('.site-nav__link', header),
      $('.site-header__cta', header),
      $('.menu-toggle', header),
    ].filter(Boolean) : [],
  };
  const media = (wrap) => $('.hero__media', wrap);

  const mm = gsap.matchMedia();

  /* ---- Motion layers + intro + idle ------------------------------------ */
  mm.add(MQ.motion, () => {
    // Motion-only layers
    const glow = document.createElement('div');
    glow.className = 'hero__glow';
    glow.setAttribute('aria-hidden', 'true');
    stage.prepend(glow);
    const beans = BEANS.map(makeBean);
    beans.forEach((b) => stage.append(b));
    const inner = (b) => b.firstElementChild;
    const unsplit = splitTitle(el.title);
    const chars = $$('.hero__char-in');
    gsap.set($$('.hero__line'), { overflow: 'visible' }); // letters flip in 3D, no mask

    // From-states, applied now (the loader still covers the page)
    gsap.set(chars, { yPercent: 70, rotationX: -100, opacity: 0, transformOrigin: '50% 100% -0.3em' });
    gsap.set(glow, { opacity: 0, scale: 0.6 });
    gsap.set(media(el.cupC), { yPercent: 105, rotate: -6 });
    gsap.set(media(el.cupL), { yPercent: 110, xPercent: 30, rotate: -28 });
    gsap.set(media(el.cupR), { yPercent: 110, xPercent: -30, rotate: 28 });
    gsap.set(el.text, { opacity: 0 });
    gsap.set(media(el.splashL), { scale: 0.2, rotate: -60, opacity: 0, filter: 'blur(14px)' });
    gsap.set(media(el.splashR), { scale: 0.2, rotate: 60, opacity: 0, filter: 'blur(14px)' });
    beans.forEach((b, i) => {
      const [x, y, s] = BEANS[i];
      gsap.set(inner(b), {
        xPercent: ((CUP_CENTRE.x - x - s / 2) / s) * 100,
        yPercent: ((CUP_CENTRE.y - y - (s * BEAN_ASPECT) / 2) / (s * BEAN_ASPECT)) * 100,
        scale: 0.15, rotation: rand(-540, 540), opacity: 0,
      });
    });
    gsap.set(el.headerItems, { yPercent: -60, opacity: 0 });
    const bandLen = el.band.getTotalLength();
    gsap.set(el.band, { strokeDasharray: bandLen, strokeDashoffset: bandLen });

    const titleIn = gsap.timeline({ paused: true })
      .to(chars, {
        yPercent: 0, rotationX: 0, opacity: 1, duration: 1.1, ease: EASE_OUT,
        stagger: { each: 0.035, from: 'center' },
      });

    const intro = gsap.timeline({ paused: true, defaults: { ease: EASE_OUT } })
      .to(glow, { opacity: 0.6, scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
      .to(media(el.cupC), { yPercent: 0, rotate: 0, duration: 1.1 }, 0)
      .to(media(el.cupL), { yPercent: 0, xPercent: 0, rotate: 0, duration: 1.2, ease: 'back.out(1.3)' }, 0.14)
      .to(media(el.cupR), { yPercent: 0, xPercent: 0, rotate: 0, duration: 1.2, ease: 'back.out(1.3)' }, 0.24)
      .to(beans.map(inner), {
        xPercent: 0, yPercent: 0, scale: 1, rotation: 0, duration: 1.5,
        stagger: { each: 0.03, from: 'random' },
      }, 0.3)
      .to(beans.map(inner), { opacity: 1, duration: 0.3, ease: 'power1.out', stagger: { each: 0.03, from: 'random' } }, 0.3)
      .to(media(el.splashL), { scale: 1, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 1, clearProps: 'filter' }, 0.5)
      .to(media(el.splashR), { scale: 1, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 1, clearProps: 'filter' }, 0.62)
      .add(drawPath(el.band, { duration: 1 }), 0.35)
      .to(el.text, { opacity: 1, duration: 0.5, ease: 'power1.out' }, 0.95)
      .to(el.headerItems, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.04 }, 0.9);

    whenLoader('reveal').then(() => titleIn.play());
    whenLoader('complete').then(() => intro.play());

    // Idle: every bean floats on its own rhythm while the hero is on screen
    const floats = beans.map((b) => gsap.to(b.querySelector('img'), {
      y: () => rand(-14, 14) * u(), rotation: rand(-18, 18),
      duration: rand(2.6, 5), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: rand(0, 2), paused: true,
    }));
    const idle = ScrollTrigger.create({
      trigger: hero, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => floats.forEach((f) => (st.isActive ? f.play() : f.pause())),
    });
    if (idle.isActive) floats.forEach((f) => f.play());

    return () => {
      titleIn.kill(); intro.kill(); idle.kill(); floats.forEach((f) => f.kill());
      glow.remove(); beans.forEach((b) => b.remove()); unsplit();
    };
  });

  /* ---- Pointer depth (desktop with a mouse) ---------------------------- */
  mm.add(`${MQ.motion} and ${MQ.desktop} and (pointer: fine)`, () => {
    const layers = [
      [media(el.cupL), 16], [media(el.cupR), 16], [media(el.cupC), 9],
      [media(el.splashL), 28], [media(el.splashR), 28], [$('.hero__glow'), -14],
      ...$$('.hero__bean').map((b) => [b.firstElementChild, DEPTH_POINTER[b.dataset.depth]]),
    ].map(([target, depth]) => ({
      depth,
      x: gsap.quickTo(target, 'x', { duration: 1.4, ease: 'power3.out' }),
      y: gsap.quickTo(target, 'y', { duration: 1.4, ease: 'power3.out' }),
    }));
    const onMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      const k = u();
      for (const l of layers) { l.x(-nx * 2 * l.depth * k); l.y(-ny * 2 * l.depth * k); }
    };
    hero.addEventListener('pointermove', onMove);
    return () => hero.removeEventListener('pointermove', onMove);
  });

  /* ---- Scroll: pinned "dolly-in" (desktop) ----------------------------- */
  mm.add(`${MQ.motion} and ${MQ.desktop}`, () => {
    const chars = $$('.hero__char');
    const beans = $$('.hero__bean');
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: hero, start: 'top top', end: '+=90%', pin: true, scrub: 1,
        pinSpacing: false, // the 90vh of scroll room is reserved in CSS (no layout shift)
        anticipatePin: 1, invalidateOnRefresh: true,
      },
    })
      // Title breaks apart, letter by letter, from the outside in
      .to(chars, {
        y: () => -rand(140, 320) * u(), x: () => rand(-40, 40) * u(), rotation: () => rand(-28, 28),
        opacity: 0, duration: 0.45, ease: 'power2.in', stagger: { each: 0.012, from: 'edges' },
      }, 0)
      // Ends on a balanced "trio" shot: the centre cup grows toward you
      // (origin at its cropped base, so it stays cropped as in Figma)…
      .fromTo(el.cupC, { scale: 1, y: 0, transformOrigin: '50% 100%' },
        { scale: 1.42, y: () => -10 * u(), duration: 1, ease: 'power1.inOut' }, 0)
      // …the side cups close in behind it, fanned outward…
      .fromTo([el.cupL, el.cupR], { transformOrigin: '50% 100%' }, {
        x: (i) => (i ? -70 : 70) * u(), y: () => -20 * u(), rotate: (i) => (i ? 9 : -9), scale: 1.3,
        duration: 1, ease: 'power1.inOut',
      }, 0)
      // …and the splashes swing in to burst behind the cups' shoulders
      .to([el.splashL, el.splashR], {
        x: (i) => (i ? -70 : 70) * u(), y: () => 90 * u(), scale: 1.55, rotate: (i) => (i ? 12 : -12),
        duration: 1, ease: 'power1.inOut',
      }, 0)
      // Ribbon settles a little lower, still wrapping the cups
      .to(el.ribbon, { y: () => 60 * u(), duration: 1, ease: 'power1.inOut' }, 0)
      // Beans rush past at their depth's speed
      .to(beans, {
        y: (i, b) => -DEPTH_SCROLL[b.dataset.depth] * u(),
        scale: (i, b) => (b.dataset.depth === '3' ? 1.9 : b.dataset.depth === '2' ? 1.25 : 1),
        rotation: () => rand(-120, 120), duration: 1,
      }, 0)
      // The light swells
      .to('.hero__glow', { scale: 1.45, duration: 1 }, 0);
  });

  /* ---- Scroll: layered parallax (tablet / phone) ----------------------- */
  mm.add(`${MQ.motion} and (max-width: 1023px)`, () => {
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    })
      .to(el.title, { y: () => -120 * u(), opacity: 0.2 }, 0)
      .to(el.cupC, { y: () => 60 * u() }, 0)
      .to([el.cupL, el.cupR], { y: () => 110 * u() }, 0)
      .to(el.ribbon, { y: () => 40 * u() }, 0)
      .to(el.splashL, { x: () => -50 * u(), rotate: -10 }, 0)
      .to(el.splashR, { x: () => 50 * u(), rotate: 10 }, 0)
      .to($$('.hero__bean'), { y: (i, b) => -DEPTH_SCROLL[b.dataset.depth] * 0.35 * u() }, 0);
  });
}
