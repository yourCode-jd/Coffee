/* Curved ribbon marquee: scrolls SVG <textPath> text along its curve.
   Markup: <svg data-ribbon data-speed="40" data-direction="-1"> … <textPath> one phrase × N … </svg>
   - Starts exactly at the Figma position (startOffset 0) and loops seamlessly
     by shifting one phrase length.
   - Runs only while visible, starts once the loader has finished, and is
     static under reduced motion.
   - Scrolling adds speed (scroll velocity, eased in and out), so the text
     surges while you scroll and settles back to its cruise speed.
   - Each update re-lays out the text along the path, so on touch / small
     screens it updates at 30fps instead of every frame (keeps the main
     thread free on phones; the motion is slow enough not to look choppy). */

import { whenLoader } from '../motion.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const lowPower = window.matchMedia('(pointer: coarse), (max-width: 1023px)');

export function initRibbons(root = document) {
  const ribbons = [...root.querySelectorAll('[data-ribbon]')];
  if (!ribbons.length) return;

  const items = ribbons.map((svg) => {
    const textPath = svg.querySelector('textPath');
    const phrase = textPath.dataset.phrase;
    return {
      svg,
      textPath,
      phraseLength: 0,
      phraseChars: phrase.length,
      speed: Number(svg.dataset.speed) || 40,        // user units (Figma px) per second
      direction: Number(svg.dataset.direction) || -1, // -1: toward path start, 1: toward path end
      offset: 0,
      visible: false,
    };
  });

  const measure = (item) => {
    // Length of one phrase (incl. separator) along the path, in user units.
    item.phraseLength = item.textPath.getSubStringLength(0, item.phraseChars);
  };

  const ready = document.fonts ? document.fonts.ready : Promise.resolve();
  ready.then(() => items.forEach(measure));

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const item = items.find((i) => i.svg === e.target);
      if (item) item.visible = e.isIntersecting;
    }
  });
  items.forEach((i) => io.observe(i.svg));

  let last = 0;
  let raf = 0;
  let lastY = window.scrollY;
  let boost = 0; // extra user units per second from scrolling
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (last && lowPower.matches && now - last < 32) return; // ~30fps cap
    const dt = last ? Math.min(now - last, 100) / 1000 : 0;
    last = now;
    const y = window.scrollY;
    const v = dt ? Math.abs(y - lastY) / dt : 0; // px per second
    lastY = y;
    boost += (Math.min(v * 0.35, 520) - boost) * Math.min(1, dt * 4);
    for (const item of items) {
      if (!item.visible || !item.phraseLength) continue;
      item.offset = (item.offset + item.direction * (item.speed + boost) * dt) % item.phraseLength;
      // Keep the offset in (-phraseLength, 0] so text always covers the path start.
      const o = item.offset > 0 ? item.offset - item.phraseLength : item.offset;
      item.textPath.setAttribute('startOffset', o.toFixed(2));
    }
  };

  let started = false;
  const start = () => { if (started && !raf && !reducedMotion.matches && !document.hidden) { last = 0; lastY = window.scrollY; raf = requestAnimationFrame(tick); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  reducedMotion.addEventListener('change', () => (reducedMotion.matches ? stop() : start()));
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  whenLoader('complete').then(() => { started = true; start(); });
}
