/* FAQ — accessible accordion + scroll motion.

   Accordion (always on, reduced motion included):
   - Each question is a <button aria-expanded aria-controls> inside an <h3>;
     its answer is a labelled region, `inert` while closed so it is skipped
     by keyboard and screen readers.
   - One item open at a time; opening one closes the others. The first item
     starts open, as in Figma.
   - Height / arrow / colour / focus transitions are CSS (css/sections/faq.css);
     with motion on, the answer comes into focus (blur → sharp) as it opens
     and the item gives a soft press.
   Motion (GSAP):
   - Title lines rise out of their masks.
   - Items unfold one after another as the list scrolls in (tipped back in
     3D, hinged on their top edge), and fold away if you scroll back up.
   - Coffee beans float at three depths in the empty space either side of
     the list (desktop ≥1280px), drifting and turning with scroll at their
     depth's speed.
   - Hover (desktop, mouse): a soft warm spotlight follows the cursor.
   Reduced motion — nothing runs and no beans are added; static, as in Figma.

   Transforms never collide: .faq-item = entrance (y, rotationX) + press
   (scale); .faq__bean = scroll depth; bean img = float. */

import { gsap, ScrollTrigger, MQ, EASE_OUT, unit, revealLines } from '../motion.js';

/* [x in the 1440 frame, top as % of the section, size, rotation, depth] */
const BEANS = [
  [150, 22, 64, -25, 3], [200, 58, 34, 40, 1], [120, 80, 46, 15, 2],
  [1215, 28, 44, 30, 2], [1290, 68, 80, -18, 3],
];
const DEPTH_SCROLL = { 1: 60, 2: 140, 3: 260 };
const rand = gsap.utils.random;

function makeBean([x, y, s, r, depth]) {
  const bean = document.createElement('div');
  bean.className = 'faq__bean';
  bean.dataset.depth = depth;
  bean.setAttribute('aria-hidden', 'true');
  bean.style.cssText = `--x:${x};--y:${y}%;--s:${s};--r:${r}deg`;
  const sizes = `(min-width: 1920px) ${Math.round(s * 1.34)}px, ${(s / 14.4).toFixed(2)}vw`;
  bean.innerHTML = `<picture>
    <source type="image/avif" srcset="assets/images/shared/bean-64.avif 64w, assets/images/shared/bean-128.avif 128w" sizes="${sizes}">
    <img src="assets/images/shared/bean-64.webp" srcset="assets/images/shared/bean-64.webp 64w, assets/images/shared/bean-128.webp 128w" sizes="${sizes}" width="64" height="66" alt="" loading="lazy" decoding="async">
  </picture>`;
  return bean;
}

export function initFaq() {
  const section = document.querySelector('.faq');
  if (!section) return;

  const list = section.querySelector('.faq__list');
  const items = [...section.querySelectorAll('.faq-item')];
  const motionQuery = window.matchMedia(MQ.motion);
  const u = () => unit(section);

  const setOpen = (item, open) => {
    const toggle = item.querySelector('.faq-item__toggle');
    const panel = item.querySelector('.faq-item__panel');
    item.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
  };

  items.forEach((item) => {
    item.querySelector('.faq-item__toggle').addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      items.forEach((other) => setOpen(other, other === item ? open : false));
      if (motionQuery.matches) {
        gsap.fromTo(item, { scale: 0.985 }, { scale: 1, duration: 0.6, ease: 'back.out(3)', overwrite: 'auto' });
      }
      // Layout below changes height: let pinned/scrubbed triggers re-measure
      // once the CSS height transition has finished.
      setTimeout(() => ScrollTrigger.refresh(), 600);
    });
  });

  const mm = gsap.matchMedia();

  /* ---- Title + items unfold ------------------------------------------- */
  mm.add(MQ.motion, () => {
    revealLines(section.querySelector('.section-title'));
    gsap.from(items, {
      y: 60, rotationX: -70, opacity: 0, transformPerspective: 1200, transformOrigin: '50% 0%',
      duration: 1.1, ease: EASE_OUT, stagger: 0.1,
      scrollTrigger: { trigger: list, start: 'top 85%', toggleActions: 'play none none reverse' },
    });
  });

  /* ---- Beans either side of the list (desktop) ------------------------ */
  mm.add(`${MQ.motion} and (min-width: 1280px)`, () => {
    const beans = BEANS.map(makeBean);
    beans.forEach((b) => section.append(b));

    gsap.fromTo(beans, {
      y: (i, b) => DEPTH_SCROLL[b.dataset.depth] * u(), rotation: (i) => (i % 2 ? -30 : 30),
    }, {
      y: (i, b) => -DEPTH_SCROLL[b.dataset.depth] * u(), rotation: (i) => (i % 2 ? 30 : -30), ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true },
    });
    const floats = beans.map((b) => gsap.to(b.querySelector('img'), {
      y: () => rand(-14, 14) * u(), x: () => rand(-8, 8) * u(), rotation: rand(-20, 20),
      duration: rand(2.6, 4.4), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: rand(0, 1.5), paused: true,
    }));
    const idle = ScrollTrigger.create({
      trigger: section, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => floats.forEach((f) => (st.isActive ? f.play() : f.pause())),
    });
    return () => { floats.forEach((f) => f.kill()); idle.kill(); beans.forEach((b) => b.remove()); };
  });

  /* ---- Spotlight (desktop, mouse) ------------------------------------- */
  mm.add(`${MQ.motion} and ${MQ.desktop} and (pointer: fine)`, () => {
    const offs = items.map((item) => {
      const move = (e) => {
        const r = item.getBoundingClientRect();
        item.style.setProperty('--sx', `${e.clientX - r.left}px`);
        item.style.setProperty('--sy', `${e.clientY - r.top}px`);
      };
      item.addEventListener('pointermove', move);
      return () => item.removeEventListener('pointermove', move);
    });
    section.classList.add('faq--spotlight');
    return () => { offs.forEach((o) => o()); section.classList.remove('faq--spotlight'); };
  });
}
