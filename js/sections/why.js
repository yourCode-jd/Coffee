/* Why choose us motion (GSAP + ScrollTrigger).

   Title — lines rise out of their masks (shared revealLines).
   Cup — pops up as the section arrives, then is tied to scroll: it turns
     from −10° to +8° and drifts upward across the section, and floats
     gently while on screen.
   Cards — slide in from their own side (left column from the left, right
     column from the right) in reading order; reverse if you scroll back up.
   Splashes — burst out of their corners when they enter, then drift with
     scroll in opposite directions.
   Reduced motion — nothing runs; the section is static, as in Figma.

   Transforms never collide: scroll motion on .why__art, entrance / float on
   .why__media, static orientation on the splash imgs. */

import { gsap, ScrollTrigger, MQ, EASE_OUT, unit, revealLines } from '../motion.js';

export function initWhy() {
  const section = document.querySelector('.why');
  if (!section) return;

  const $ = (s) => section.querySelector(s);
  const title = $('.why__title');
  const cup = $('.why__cup');
  const cupMedia = $('.why__cup .why__media');
  const cards = [...section.querySelectorAll('.why-card')];
  const splashTop = $('.why__splash--top');
  const splashBottom = $('.why__splash--bottom');
  const u = () => unit(section);

  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    revealLines(title);

    // Cup: entrance pop…
    gsap.from(cupMedia, {
      scale: 0.75, yPercent: 20, opacity: 0, duration: 1.4, ease: EASE_OUT,
      scrollTrigger: { trigger: cup, start: 'top 90%', toggleActions: 'play none none reverse' },
    });
    // …turn + drift tied to scroll…
    gsap.fromTo(cup, { rotate: -10, y: () => 80 * u() }, {
      rotate: 8, y: () => -80 * u(), ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true },
    });
    // …and an idle float while visible
    const float = gsap.to(cupMedia.querySelector('img'), {
      y: () => -16 * u(), rotate: -2, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true,
    });
    const floatST = ScrollTrigger.create({
      trigger: section, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => (st.isActive ? float.play() : float.pause()),
    });

    // Cards slide in from their side of the cup
    cards.forEach((card) => {
      const fromLeft = card.getBoundingClientRect().left + card.offsetWidth / 2 < section.clientWidth / 2;
      gsap.from(card, {
        x: fromLeft ? -140 : 140, opacity: 0, rotate: fromLeft ? -4 : 4, duration: 1.2, ease: EASE_OUT,
        scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none reverse' },
      });
      gsap.from(card.children, {
        y: 20, opacity: 0, duration: 0.8, ease: EASE_OUT, stagger: 0.1, delay: 0.25,
        scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none reverse' },
      });
    });

    // Splashes: burst from the corner, then drift with scroll
    [[splashTop, 1], [splashBottom, -1]].forEach(([splash, dir]) => {
      gsap.from(splash.querySelector('.why__media'), {
        scale: 0.3, rotate: 25 * dir, opacity: 0, duration: 1.2, ease: EASE_OUT,
        scrollTrigger: { trigger: splash, start: 'top 92%', toggleActions: 'play none none reverse' },
      });
      gsap.to(splash, {
        y: () => 60 * dir * u(), rotate: 6 * dir, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true },
      });
    });

    return () => { float.kill(); floatST.kill(); };
  });
}
