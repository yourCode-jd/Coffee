/* About motion (GSAP + ScrollTrigger).

   Statement — "scroll-lit": the sentence waits as faint ghost text and each
     word pulls into focus in reading order (blur → sharp, dim → full, a small
     rise) as you scroll. Each image pill pops open from its centre at its
     place in the sentence, its picture turning into place.
   CUP render — opens with an iris (circular reveal) while it rises and
     straightens; coffee beans burst out from behind it into the empty corners
     around the cup, then float in three depth planes and drift with scroll at
     their depth's speed. The cup itself drifts with parallax and floats.
   Pointer (desktop, mouse) — cup and beans shift by depth.
   Everything on scroll is scrubbed, so it plays forwards and back.
   Reduced motion — nothing runs and no beans are added: the section is the
     static Figma frame.

   Transforms never collide: .about__cup = scroll parallax; .about__cup-media
   = reveal (yPercent, scale, rotate) + pointer (x/y); cup img = float.
   .about__bean = scroll depth; .about__bean-inner = burst + pointer (x/y);
   bean img = float. */

import { gsap, ScrollTrigger, MQ, unit } from '../motion.js';

/* Beans around the CUP render, in its 670 × 580 box: [x, y, size, rotation, depth].
   Placed in the empty corners (clear of the cup and the CUP letters); depth
   1 = far (small, soft), 2 = mid, 3 = near (big, out of focus). */
const BEANS = [
  [70, 110, 62, -25, 3], [165, 255, 30, 40, 1], [548, 70, 46, 30, 2],
  [600, 225, 26, -50, 1], [-118, 300, 82, 18, 3], [700, 430, 54, -22, 2],
];
const DEPTH_POINTER = { 1: 6, 2: 14, 3: 30 };
const DEPTH_SCROLL = { 1: 40, 2: 110, 3: 240 };
const rand = gsap.utils.random;

/* Wrap each word of the statement's text in <span class="about__word">.
   Spaces stay as text nodes, so the sentence reads the same to assistive tech. */
function splitWords(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest('.about__pill') || !n.data.trim()
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    node.data.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
      const span = document.createElement('span');
      span.className = 'about__word';
      span.textContent = part;
      frag.append(span);
    });
    node.replaceWith(frag);
  });
}

function makeBean([x, y, s, r, depth]) {
  const bean = document.createElement('div');
  bean.className = 'about__bean';
  bean.dataset.depth = depth;
  bean.setAttribute('aria-hidden', 'true');
  bean.style.cssText = `--x:${x};--y:${y};--s:${s};--r:${r}deg`;
  // the cup box is 670u wide (≤ 420px on phones)
  const sizes = `(max-width: 767px) ${Math.round(s * 0.63)}px, (min-width: 1920px) ${Math.round(s * 1.34)}px, ${(s / 14.4).toFixed(2)}vw`;
  bean.innerHTML = `<div class="about__bean-inner"><picture>
    <source type="image/avif" srcset="assets/images/shared/bean-64.avif 64w, assets/images/shared/bean-128.avif 128w, assets/images/shared/bean-192.avif 192w" sizes="${sizes}">
    <img src="assets/images/shared/bean-64.webp" srcset="assets/images/shared/bean-64.webp 64w, assets/images/shared/bean-128.webp 128w, assets/images/shared/bean-192.webp 192w" sizes="${sizes}" width="64" height="66" alt="" loading="lazy" decoding="async">
  </picture></div>`;
  return bean;
}

export function initAbout() {
  const section = document.querySelector('.about');
  if (!section) return;

  const statement = section.querySelector('.about__statement');
  const cup = section.querySelector('.about__cup');
  const cupMedia = section.querySelector('.about__cup-media');
  const cupImg = cupMedia.querySelector('img');
  const u = () => unit(section);

  const mm = gsap.matchMedia();

  mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (ctx) => {
    if (!ctx.conditions.motion) return;
    const { desktop } = ctx.conditions;

    if (!statement.querySelector('.about__word')) splitWords(statement);
    const pieces = [...statement.querySelectorAll('.about__word, .about__pill')];
    const words = pieces.filter((p) => p.classList.contains('about__word'));

    /* ---- Statement: scroll-lit ---------------------------------------- */
    gsap.set(words, { opacity: 0.14, yPercent: 18, filter: desktop ? 'blur(6px)' : 'none' });
    const lit = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: statement, start: 'top 78%', end: 'bottom 45%', scrub: 1 },
    });
    const step = 1 / pieces.length;
    pieces.forEach((piece, i) => {
      const at = i * step;
      if (piece.classList.contains('about__pill')) {
        lit.fromTo(piece, { clipPath: 'inset(0% 50% 0% 50% round 100px)', scale: 0.6 },
          { clipPath: 'inset(0% 0% 0% 0% round 100px)', scale: 1, duration: step * 4, ease: 'back.out(1.6)' }, at)
          .fromTo(piece.querySelector('img'), { scale: 1.7, rotate: -25 },
            { scale: 1, rotate: 0, duration: step * 5, ease: 'power2.out' }, at);
      } else {
        lit.to(piece, {
          opacity: 1, yPercent: 0, filter: desktop ? 'blur(0px)' : 'none',
          duration: step * 3, ease: 'power1.out',
        }, at);
      }
    });

    /* ---- CUP render: iris reveal + bean burst -------------------------- */
    const beans = BEANS.map(makeBean);
    beans.forEach((b) => cup.append(b));
    const inner = (b) => b.firstElementChild;

    const reveal = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: cup, start: 'top 92%', end: 'top 30%', scrub: 1 },
    })
      .fromTo(cupMedia,
        { clipPath: 'circle(0% at 50% 45%)', yPercent: 20, scale: 0.88, rotate: -8 },
        { clipPath: 'circle(75% at 50% 50%)', yPercent: 0, scale: 1, rotate: 0, duration: 1, ease: 'power2.out' }, 0)
      .fromTo(beans.map(inner), {
        // start stacked behind the cup's centre (335, 290 in the box)
        xPercent: (i) => ((335 - BEANS[i][0] - BEANS[i][2] / 2) / BEANS[i][2]) * 100,
        yPercent: (i) => ((290 - BEANS[i][1] - BEANS[i][2] / 2) / BEANS[i][2]) * 100,
        scale: 0.2, rotation: () => rand(-400, 400), opacity: 0,
      }, {
        xPercent: 0, yPercent: 0, scale: 1, rotation: 0, opacity: 1,
        duration: 0.7, ease: 'power3.out', stagger: 0.04,
      }, 0.3);

    // Parallax: the cup drifts; beans drift at their depth's speed
    gsap.fromTo(cup, { y: () => 60 * u() }, {
      y: () => -60 * u(), ease: 'none',
      scrollTrigger: { trigger: cup, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
    gsap.fromTo(beans, { y: (i, b) => DEPTH_SCROLL[b.dataset.depth] * u() }, {
      y: (i, b) => -DEPTH_SCROLL[b.dataset.depth] * u(), ease: 'none',
      scrollTrigger: { trigger: cup, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });

    // Idle: cup and beans float while on screen
    const floats = [
      gsap.to(cupImg, { y: () => -14 * u(), rotate: 2, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }),
      ...beans.map((b) => gsap.to(b.querySelector('img'), {
        y: () => rand(-12, 12) * u(), rotation: rand(-20, 20),
        duration: rand(2.4, 4.6), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: rand(0, 1.5), paused: true,
      })),
    ];
    const idle = ScrollTrigger.create({
      trigger: cup, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => floats.forEach((f) => (st.isActive ? f.play() : f.pause())),
    });

    /* ---- Pointer depth (desktop, mouse) ------------------------------ */
    let onMove;
    if (desktop && window.matchMedia('(pointer: fine)').matches) {
      const layers = [[cupMedia, 12], ...beans.map((b) => [inner(b), DEPTH_POINTER[b.dataset.depth]])]
        .map(([target, depth]) => ({
          depth,
          x: gsap.quickTo(target, 'x', { duration: 1.4, ease: 'power3.out' }),
          y: gsap.quickTo(target, 'y', { duration: 1.4, ease: 'power3.out' }),
        }));
      onMove = (e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        const k = u();
        for (const l of layers) { l.x(-nx * 2 * l.depth * k); l.y(-ny * 2 * l.depth * k); }
      };
      section.addEventListener('pointermove', onMove);
    }

    return () => {
      reveal.kill(); idle.kill(); floats.forEach((f) => f.kill());
      if (onMove) section.removeEventListener('pointermove', onMove);
      beans.forEach((b) => b.remove());
    };
  });
}
