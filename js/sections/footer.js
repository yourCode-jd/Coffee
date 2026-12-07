/* Footer motion (GSAP + ScrollTrigger).

   Entrance — plays once when the footer top reaches 80% of the viewport,
   one piece at a time: ribbon draws on → ribbon text → cup rises →
   left splash → right splash → footer links → social links → legal row.
   Wordmark — its letters rise from below their mask, scrubbed to the
   last stretch of scroll, landing as the page bottom is reached.
   Reduced motion — nothing runs; the footer is static, as in Figma. */

import { gsap, MQ, EASE_OUT, drawPath } from '../motion.js';

export function initFooter() {
  const footer = document.querySelector('.site-footer');
  if (!footer) return;

  const $ = (s) => footer.querySelector(s);
  const $$ = (s) => [...footer.querySelectorAll(s)];

  const el = {
    band: $('.site-footer__ribbon .ribbon__band'),
    text: $('.site-footer__ribbon .ribbon__text'),
    cup: $('.footer-art__cup .footer-art__media'),
    splashL: $('.footer-art__splash--left .footer-art__media'),
    splashR: $('.footer-art__splash--right .footer-art__media'),
    nav: $$('.footer-nav:not(.footer-nav--social) .footer-nav__link'),
    social: $$('.footer-nav--social .footer-nav__link'),
    legal: $('.site-footer__legal'),
    wordmark: $('.site-footer__wordmark'),
    letters: $$('.site-footer__wordmark path'),
  };

  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    const bandLen = el.band.getTotalLength();
    gsap.set(el.band, { strokeDasharray: bandLen, strokeDashoffset: bandLen });
    gsap.set(el.text, { opacity: 0 });
    gsap.set(el.cup, { yPercent: 35, opacity: 0 });
    gsap.set(el.splashL, { scale: 0.3, rotate: 35, opacity: 0 });
    gsap.set(el.splashR, { scale: 0.3, rotate: -35, opacity: 0 });
    gsap.set([...el.nav, ...el.social], { yPercent: 60, opacity: 0 });
    gsap.set(el.legal, { y: 24, opacity: 0 });

    gsap.timeline({
      defaults: { ease: EASE_OUT, clearProps: 'all' },
      scrollTrigger: { trigger: footer, start: 'top 80%', once: true },
    })
      .add(drawPath(el.band, { duration: 1.5 }), 0)
      .to(el.text, { opacity: 1, duration: 0.8, ease: 'power1.out' }, 0.8)
      .to(el.cup, { yPercent: 0, opacity: 1, duration: 1.3 }, 0.4)
      .to(el.splashL, { scale: 1, rotate: 0, opacity: 1, duration: 1.1 }, 0.9)
      .to(el.splashR, { scale: 1, rotate: 0, opacity: 1, duration: 1.1 }, 1.15)
      .to(el.nav, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.08 }, 1.3)
      .to(el.social, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.08 }, 1.5)
      .to(el.legal, { y: 0, opacity: 1, duration: 0.9 }, 1.9);

    // Wordmark letters: scrubbed, staggered rise into their mask.
    gsap.fromTo(el.letters, { yPercent: 105 }, {
      yPercent: 0,
      ease: 'power2.out',
      stagger: 0.08,
      scrollTrigger: { trigger: el.wordmark, start: 'top bottom', end: () => 'bottom bottom', endTrigger: footer, scrub: 1 },
    });
  });
}
