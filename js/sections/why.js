/* Why choose us motion (GSAP + ScrollTrigger).

   Title — lines rise out of their masks (shared revealLines).
   Cup — pops up as the section arrives with a warm light blooming behind it,
     then turns from −10° to +8° with scroll (about its centre, so it stays
     centred in the ring), and floats. In the stacked layout it also drifts.
   Orbit (desktop layout, ≥1200px) — scrubbed as the section scrolls in:
     a fine ring draws itself around the cup and three coffee beans orbit
     along it (passing behind the cup); then a line draws from the ring to
     each feature card, a gold dot lands at its end, and the card comes into
     focus (blur → sharp) gliding out from the cup. The features read as
     radiating from the cup. Plays back in reverse when scrolling up.
   Cards (stacked layout, <1200px) — come into focus one after another.
   Card hover (desktop, mouse) — a soft spotlight follows the cursor.
   Splashes — burst out of their corners, slosh gently, and only ever drift
     outward with scroll, so the edge where the Figma crop cuts the liquid
     stays outside the frame.
   Reduced motion — nothing runs and no motion layers are added; static, as
     in Figma.

   Transforms never collide: .why__art = scroll; .why__media = entrance /
   float / slosh; splash img = static orientation; .why-card = entrance. */

import { gsap, ScrollTrigger, MQ, EASE_OUT, unit, revealLines } from '../motion.js';

const SVG = 'http://www.w3.org/2000/svg';
const CENTRE = { x: 720, y: 750 }; // the cup's centre in the 1440 × 1260 frame
const RADIUS = 270;

export function initWhy() {
  const section = document.querySelector('.why');
  if (!section) return;

  const $ = (s) => section.querySelector(s);
  const stage = $('.why__stage');
  const title = $('.why__title');
  const cup = $('.why__cup');
  const cupMedia = $('.why__cup .why__media');
  const cards = [...section.querySelectorAll('.why-card')];
  const splashTop = $('.why__splash--top');
  const splashBottom = $('.why__splash--bottom');
  const u = () => unit(section);

  const mm = gsap.matchMedia();

  /* ---- Cup, glow, splashes, title (all layouts) ------------------------ */
  mm.add(MQ.motion, () => {
    revealLines(title);

    const glow = document.createElement('div');
    glow.className = 'why__glow';
    glow.setAttribute('aria-hidden', 'true');
    stage.prepend(glow);

    // Cup: entrance pop with the light blooming behind it…
    gsap.timeline({
      defaults: { ease: EASE_OUT },
      scrollTrigger: { trigger: cup, start: 'top 90%', toggleActions: 'play none none reverse' },
    })
      .from(cupMedia, { scale: 0.75, yPercent: 20, opacity: 0, duration: 1.4 }, 0)
      .fromTo(glow, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.8, ease: 'power2.out' }, 0.1);
    // …turn tied to scroll (it turns about its centre, so it stays centred
    // in the orbit ring)…
    gsap.fromTo(cup, { rotate: -10 }, {
      rotate: 8, ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1 },
    });
    // …and idle loops while visible: cup float, light breathing, splash slosh
    const loops = [
      gsap.to(cupMedia.querySelector('img'), { y: () => -16 * u(), rotate: -2, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }),
      gsap.to(glow, { scale: 1.08, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }),
    ];

    // Splashes: burst from their corner, slosh hinged on it, drift outward only
    [[splashTop, 1], [splashBottom, -1]].forEach(([splash, dir]) => {
      const media = splash.querySelector('.why__media');
      gsap.from(media, {
        scale: 0.3, rotate: 18 * dir, opacity: 0, filter: 'blur(10px)', duration: 1.3, ease: EASE_OUT, clearProps: 'filter',
        scrollTrigger: { trigger: splash, start: 'top 92%', toggleActions: 'play none none reverse' },
      });
      loops.push(gsap.to(media, {
        scaleX: 1.05, scaleY: 0.97, skewX: 2.5 * dir, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true,
        delay: dir > 0 ? 0 : 0.7,
      }));
      // top splash only moves up, bottom only down (outward = off the frame edge)
      gsap.to(splash, {
        y: () => -50 * dir * u(), rotate: 5 * dir, ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true },
      });
    });

    const idle = ScrollTrigger.create({
      trigger: section, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => loops.forEach((l) => (st.isActive ? l.play() : l.pause())),
    });

    return () => { loops.forEach((l) => l.kill()); idle.kill(); glow.remove(); };
  });

  /* ---- Orbit + connectors (desktop layout) ----------------------------- */
  mm.add(`${MQ.motion} and (min-width: 1200px)`, () => {
    // SVG in frame coordinates, placed like the hero ribbon
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'why__orbit');
    svg.setAttribute('viewBox', '0 0 1440 1260');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const ring = document.createElementNS(SVG, 'circle');
    ring.setAttribute('class', 'why__ring');
    ring.setAttribute('cx', CENTRE.x); ring.setAttribute('cy', CENTRE.y); ring.setAttribute('r', RADIUS);
    ring.setAttribute('pathLength', '1');
    svg.append(ring);
    const links = cards.map(() => {
      const line = document.createElementNS(SVG, 'path');
      line.setAttribute('class', 'why__link');
      line.setAttribute('pathLength', '1');
      const dot = document.createElementNS(SVG, 'circle');
      dot.setAttribute('class', 'why__dot');
      dot.setAttribute('r', '5');
      svg.append(line, dot);
      return { line, dot };
    });
    stage.prepend(svg);

    // Beans orbiting along the ring (behind the cup)
    const orbit = document.createElement('div');
    orbit.className = 'why__orbit-beans';
    orbit.setAttribute('aria-hidden', 'true');
    [[0, 54, -20], [120, 40, 35], [240, 46, 70]].forEach(([a, s, r]) => {
      const bean = document.createElement('div');
      bean.className = 'why__orbit-bean';
      bean.style.cssText = `--a:${a}deg;--s:${s};--r:${r}deg`;
      bean.innerHTML = `<picture>
        <source type="image/avif" srcset="assets/images/shared/bean-64.avif 64w, assets/images/shared/bean-128.avif 128w" sizes="${(s / 14.4).toFixed(2)}vw">
        <img src="assets/images/shared/bean-64.webp" srcset="assets/images/shared/bean-64.webp 64w, assets/images/shared/bean-128.webp 128w" sizes="${(s / 14.4).toFixed(2)}vw" width="64" height="66" alt="" loading="lazy" decoding="async">
      </picture>`;
      orbit.append(bean);
    });
    stage.prepend(orbit);

    // Connector geometry from the cards' layout boxes (transforms ignored),
    // converted to frame coordinates; recomputed on every refresh.
    const layout = () => {
      const k = u();
      const half = stage.clientWidth / 2;
      cards.forEach((card, i) => {
        const x = 720 + (card.offsetLeft - half) / k;
        const y = card.offsetTop / k;
        const w = card.offsetWidth / k;
        const h = card.offsetHeight / k;
        const left = x + w / 2 < CENTRE.x;
        const tx = left ? x + w : x;           // inner edge, facing the cup
        const ty = y + h / 2;
        const ang = Math.atan2(ty - CENTRE.y, tx - CENTRE.x);
        const px = CENTRE.x + RADIUS * Math.cos(ang);
        const py = CENTRE.y + RADIUS * Math.sin(ang);
        const mx = (px + tx) / 2;
        links[i].line.setAttribute('d', `M${px.toFixed(1)} ${py.toFixed(1)} C${mx.toFixed(1)} ${py.toFixed(1)} ${mx.toFixed(1)} ${ty.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`);
        links[i].dot.setAttribute('cx', tx.toFixed(1));
        links[i].dot.setAttribute('cy', ty.toFixed(1));
        card.dataset.side = left ? 'left' : 'right';
      });
    };
    layout();
    ScrollTrigger.addEventListener('refreshInit', layout);

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: stage, start: 'top 65%', end: 'center 45%', scrub: 1 },
    })
      .fromTo(ring, { strokeDashoffset: 1, strokeDasharray: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power1.inOut' }, 0)
      .fromTo(orbit.children, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, stagger: 0.06, ease: 'back.out(2)' }, 0.25);
    links.forEach(({ line, dot }, i) => {
      const card = cards[i];
      const at = 0.4 + i * 0.12;
      tl.fromTo(line, { strokeDashoffset: 1, strokeDasharray: 1 }, { strokeDashoffset: 0, duration: 0.25 }, at)
        .fromTo(dot, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.1, ease: 'back.out(3)' }, at + 0.22)
        .fromTo(card,
          { opacity: 0, x: () => (card.dataset.side === 'left' ? 70 : -70) * u(), scale: 0.92, filter: 'blur(10px)' },
          { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)', duration: 0.3, ease: 'power2.out' }, at + 0.15)
        .from(card.children, { y: 18, opacity: 0, duration: 0.2, stagger: 0.05, ease: 'power2.out' }, at + 0.25);
    });

    // Beans travel the orbit while the section is on screen
    const spin = gsap.to(orbit, { rotation: 360, duration: 36, ease: 'none', repeat: -1, paused: true });
    const spinST = ScrollTrigger.create({
      trigger: section, start: 'top bottom', end: 'bottom top',
      onToggle: (st) => (st.isActive ? spin.play() : spin.pause()),
    });

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', layout);
      spin.kill(); spinST.kill(); svg.remove(); orbit.remove();
      cards.forEach((c) => { gsap.set(c, { clearProps: 'filter' }); delete c.dataset.side; });
    };
  });

  /* ---- Cards come into focus (stacked layout) ------------------------- */
  mm.add(`${MQ.motion} and (max-width: 1199px)`, () => {
    // no ring here, so the cup can also drift with scroll
    gsap.fromTo(cup, { y: () => 60 * u() }, {
      y: () => -60 * u(), ease: 'none',
      scrollTrigger: { trigger: cup, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true },
    });
    cards.forEach((card) => {
      gsap.timeline({
        defaults: { ease: EASE_OUT },
        scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none reverse' },
      })
        .from(card, { y: 60, opacity: 0, scale: 0.95, filter: 'blur(8px)', duration: 1.1, clearProps: 'filter' }, 0)
        .from(card.children, { y: 18, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.2);
    });
  });

  /* ---- Card spotlight (desktop, mouse) --------------------------------- */
  mm.add(`${MQ.motion} and ${MQ.desktop} and (pointer: fine)`, () => {
    const handlers = cards.map((card) => {
      const move = (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--sx', `${e.clientX - r.left}px`);
        card.style.setProperty('--sy', `${e.clientY - r.top}px`);
      };
      card.addEventListener('pointermove', move);
      return () => card.removeEventListener('pointermove', move);
    });
    section.classList.add('why--spotlight');
    return () => { handlers.forEach((h) => h()); section.classList.remove('why--spotlight'); };
  });

}
