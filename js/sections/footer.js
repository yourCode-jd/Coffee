/* Footer motion (GSAP + ScrollTrigger).

   Entrance — plays once when the footer top reaches 80% of the viewport,
   one piece at a time: ribbon draws on → ribbon text → cup rises and
   straightens while a warm light blooms behind it → left splash → right
   splash (both burst out from behind the cup, coming into focus) → footer
   links → social links → legal row.
   Idle (while the footer is on screen) — the cup floats, the light
   breathes and the splashes slosh gently, hinged on the edge hidden behind
   the cup, so the edge where the Figma crop cuts the liquid never shows.
   Pointer (desktop, mouse) — cup, splashes and light shift by depth.
   Links (desktop, mouse) — on hover the word rolls up and a copy rolls in
   from below.
   Wordmark — its letters rise from below their mask with a slight turn,
   scrubbed to the last stretch of scroll, landing as the page bottom is
   reached.
   Reduced motion — nothing runs and no light or roll copies are added; the
   footer is static, as in Figma.

   Transforms never collide: .footer-art__media = entrance; .footer-art__item
   = slosh (scaleX/Y, skewX) + pointer depth (x, y); cup img = float; imgs
   keep their static CSS flips; links = entrance; .footer-roll spans = CSS
   hover. */

import { gsap, ScrollTrigger, MQ, EASE_OUT, unit, drawPath } from '../motion.js';

export function initFooter() {
  const footer = document.querySelector('.site-footer');
  if (!footer) return;

  const $ = (s) => footer.querySelector(s);
  const $$ = (s) => [...footer.querySelectorAll(s)];
  const u = () => unit(footer);

  const el = {
    art: $('.footer-art'),
    band: $('.site-footer__ribbon .ribbon__band'),
    text: $('.site-footer__ribbon .ribbon__text'),
    cupItem: $('.footer-art__cup'),
    cup: $('.footer-art__cup .footer-art__media'),
    splashItems: [$('.footer-art__splash--left'), $('.footer-art__splash--right')],
    splashL: $('.footer-art__splash--left .footer-art__media'),
    splashR: $('.footer-art__splash--right .footer-art__media'),
    links: $$('.footer-nav__link'),
    nav: $$('.footer-nav:not(.footer-nav--social) .footer-nav__link'),
    social: $$('.footer-nav--social .footer-nav__link'),
    legal: $('.site-footer__legal'),
    wordmark: $('.site-footer__wordmark'),
    letters: $$('.site-footer__wordmark path'),
  };

  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    const glow = document.createElement('div');
    glow.className = 'footer-art__glow';
    el.art.prepend(glow);

    const bandLen = el.band.getTotalLength();
    gsap.set(el.band, { strokeDasharray: bandLen, strokeDashoffset: bandLen });
    gsap.set(el.text, { opacity: 0 });
    gsap.set(glow, { opacity: 0, scale: 0.5 });
    gsap.set(el.cup, { yPercent: 35, rotate: -12, scale: 0.85, opacity: 0 });
    gsap.set(el.splashL, { scale: 0.3, rotate: 35, opacity: 0, filter: 'blur(10px)' });
    gsap.set(el.splashR, { scale: 0.3, rotate: -35, opacity: 0, filter: 'blur(10px)' });
    gsap.set([...el.nav, ...el.social], { yPercent: 60, opacity: 0 });
    gsap.set(el.legal, { y: 24, opacity: 0 });

    gsap.timeline({
      defaults: { ease: EASE_OUT, clearProps: 'all' },
      scrollTrigger: { trigger: footer, start: 'top 80%', once: true },
    })
      .add(drawPath(el.band, { duration: 1.5 }), 0)
      .to(el.text, { opacity: 1, duration: 0.8, ease: 'power1.out' }, 0.8)
      .to(glow, { opacity: 1, scale: 1, duration: 1.8, ease: 'power2.out', clearProps: 'none' }, 0.4)
      .to(el.cup, { yPercent: 0, rotate: 0, scale: 1, opacity: 1, duration: 1.4 }, 0.4)
      .to(el.splashL, { scale: 1, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'back.out(1.4)' }, 0.9)
      .to(el.splashR, { scale: 1, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'back.out(1.4)' }, 1.15)
      .to(el.nav, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.08 }, 1.3)
      .to(el.social, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.08 }, 1.5)
      .to(el.legal, { y: 0, opacity: 1, duration: 0.9 }, 1.9);

    // Idle loops while the footer is on screen. The splashes hinge on their
    // cut edge (the left one is mirrored, so its cut edge is on its right).
    el.splashItems.forEach((item, k) => gsap.set(item, { transformOrigin: k ? '0% 55%' : '100% 55%' }));
    const loops = [
      gsap.to(el.cup.querySelector('img'), { y: () => -14 * u(), rotate: 2, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }),
      gsap.to(glow, { scale: 1.08, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }),
      ...el.splashItems.map((item, k) => gsap.to(item, {
        scaleX: 1.05, scaleY: 0.96, skewX: k ? 3 : -3,
        duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: k * 0.7, paused: true,
      })),
    ];
    const idle = ScrollTrigger.create({
      trigger: footer, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => loops.forEach((l) => (st.isActive ? l.play() : l.pause())),
    });

    // Wordmark letters: scrubbed, staggered rise into their mask with a turn.
    gsap.fromTo(el.letters, { yPercent: 105, rotate: (i) => (i % 2 ? 6 : -6) }, {
      yPercent: 0, rotate: 0,
      ease: 'power2.out',
      stagger: 0.08,
      scrollTrigger: { trigger: el.wordmark, start: 'top bottom', end: () => 'bottom bottom', endTrigger: footer, scrub: 1 },
    });

    return () => { loops.forEach((l) => l.kill()); idle.kill(); glow.remove(); };
  });

  /* ---- Pointer depth + link roll (desktop, mouse) ----------------------- */
  mm.add(`${MQ.motion} and ${MQ.desktop} and (pointer: fine)`, () => {
    const layers = [[el.cupItem, 14], [el.splashItems[0], 26], [el.splashItems[1], 26]]
      .map(([t, depth]) => ({
        depth,
        x: gsap.quickTo(t, 'x', { duration: 1.4, ease: 'power3.out' }),
        y: gsap.quickTo(t, 'y', { duration: 1.4, ease: 'power3.out' }),
      }));
    const move = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      const k = u();
      for (const l of layers) { l.x(-nx * 2 * l.depth * k); l.y(-ny * 2 * l.depth * k); }
    };
    footer.addEventListener('pointermove', move);

    // Text roll: the visible word + an aria-hidden copy (the link's
    // accessible name stays the single word)
    const originals = el.links.map((link) => {
      const label = link.textContent;
      const roll = document.createElement('span');
      roll.className = 'footer-roll';
      const a = document.createElement('span');
      a.textContent = label;
      const b = document.createElement('span');
      b.textContent = label;
      b.setAttribute('aria-hidden', 'true');
      roll.append(a, b);
      link.replaceChildren(roll);
      return [link, label];
    });

    return () => {
      footer.removeEventListener('pointermove', move);
      originals.forEach(([link, label]) => { link.textContent = label; });
    };
  });
}
