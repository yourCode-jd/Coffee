/* FAQ — accessible accordion + scroll motion.

   Accordion (always on, reduced motion included):
   - Each question is a <button aria-expanded aria-controls> inside an <h3>;
     its answer is a labelled region, `inert` while closed so it is skipped
     by keyboard and screen readers.
   - One item open at a time; opening one closes the others. The first item
     starts open, as in Figma.
   - Height / arrow / colour transitions are CSS (css/sections/faq.css).
   Motion (GSAP): title lines rise; items rise in one after another as the
   list scrolls in, and reverse if you scroll back up. */

import { gsap, ScrollTrigger, MQ, EASE_OUT, revealLines } from '../motion.js';

export function initFaq() {
  const section = document.querySelector('.faq');
  if (!section) return;

  const items = [...section.querySelectorAll('.faq-item')];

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
      // Layout below changes height: let pinned/scrubbed triggers re-measure
      // once the CSS height transition has finished.
      setTimeout(() => ScrollTrigger.refresh(), 600);
    });
  });

  const mm = gsap.matchMedia();
  mm.add(MQ.motion, () => {
    revealLines(section.querySelector('.section-title'));
    gsap.from(items, {
      y: 50, opacity: 0, duration: 0.9, ease: EASE_OUT, stagger: 0.09,
      scrollTrigger: { trigger: section.querySelector('.faq__list'), start: 'top 85%', toggleActions: 'play none none reverse' },
    });
  });
}
