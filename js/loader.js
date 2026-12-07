/* ==========================================================================
   Page loader — coffee bean split reveal (Web Animations API, no dependencies)

   1. Appear    bean scales/rotates into view
   2. Breathe   gentle pulse while the page finishes loading
   3. Crack     roast "shake", then halves part to the Figma concept gap
   4. Reveal    halves sweep off-screen; loader removed

   Events on document (and html.is-revealed for CSS):
     loader:reveal   — halves start opening (hero entrance syncs to this)
     loader:complete — loader removed, page interactive
   ========================================================================== */

(() => {
  const root = document.documentElement;
  const loader = document.querySelector('[data-loader]');

  const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const EASE_IN_OUT = 'cubic-bezier(0.76, 0, 0.24, 1)';
  const MIN_BREATHE = 400;  // ms the bean rests before cracking, even on a warm cache
  const MAX_WAIT = 4000;    // never hold the page longer than this for assets

  const reveal = () => {
    root.classList.add('is-revealed');
    document.dispatchEvent(new CustomEvent('loader:reveal'));
  };

  const finish = () => {
    root.classList.add('is-revealed');
    loader?.remove();
    root.classList.remove('is-loading');
    document.querySelectorAll('[data-loader-inert]').forEach((el) => {
      el.inert = false;
      el.removeAttribute('data-loader-inert');
    });
    document.dispatchEvent(new CustomEvent('loader:complete'));
  };

  // Reduced motion / no loader markup: skip straight to the page.
  if (!loader || !root.classList.contains('is-loading') || !loader.animate) {
    reveal();
    finish();
    return;
  }

  loader.style.animation = 'none'; // cancel CSS failsafe — JS is in control

  // Keep focus/AT out of the page while it is covered.
  for (const el of document.body.children) {
    if (el !== loader && el.tagName !== 'SCRIPT') {
      el.inert = true;
      el.setAttribute('data-loader-inert', '');
    }
  }

  const left = loader.querySelector('.loader__panel--left');
  const right = loader.querySelector('.loader__panel--right');
  const panels = [left, right];

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Run an animation, then bake its end state into inline style so the next
  // phase starts exactly where this one stopped.
  const run = (el, keyframes, options) => {
    const a = el.animate(keyframes, { fill: 'forwards', ...options });
    return a.finished.then(() => {
      a.commitStyles();
      a.cancel();
    });
  };

  const imagesReady = Promise.all(
    [...loader.querySelectorAll('img')].map((img) => img.decode().catch(() => {}))
  );

  const pageLoaded = new Promise((resolve) => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve, { once: true });
  });
  const pageReady = Promise.race([
    Promise.all([pageLoaded, document.fonts?.ready]),
    wait(MAX_WAIT),
  ]);

  const sequence = async () => {
    await Promise.race([imagesReady, wait(2500)]);

    // 1 — Appear: the bean settles into place.
    await Promise.all([
      run(left,  [{ opacity: 0, scale: '0.78', rotate: '-10deg' }, { opacity: 1, scale: '1', rotate: '0deg' }], { duration: 900, easing: EASE_OUT }),
      run(right, [{ opacity: 0, scale: '0.78', rotate: '-10deg' }, { opacity: 1, scale: '1', rotate: '0deg' }], { duration: 900, easing: EASE_OUT }),
    ]);

    // 2 — Breathe until the page is ready (at least MIN_BREATHE).
    const breathe = panels.map((p) =>
      p.animate([{ scale: '1' }, { scale: '1.035' }], {
        duration: 900, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out',
      })
    );
    await Promise.all([pageReady, wait(MIN_BREATHE)]);
    const currentScale = getComputedStyle(left).scale;
    breathe.forEach((a) => a.cancel());

    // 3 — Crack: a quick roast shake, then the halves part (Figma concept frame).
    const shake = [
      { scale: currentScale, rotate: '0deg' },
      { rotate: '-2deg', offset: 0.2 },
      { rotate: '2deg', offset: 0.4 },
      { rotate: '-1.2deg', offset: 0.6 },
      { rotate: '0.8deg', offset: 0.8 },
      { scale: '1', rotate: '0deg' },
    ];
    await Promise.all(panels.map((p) => run(p, shake, { duration: 380, easing: 'linear' })));

    loader.style.background = 'transparent'; // the gap now shows the page
    reveal();

    const gap = Math.max(24, window.innerWidth * 0.03);
    await Promise.all([
      run(left,  [{ translate: '0px 0px', scale: '1' }, { translate: `${-gap}px 0px`, scale: '1.12' }], { duration: 420, easing: EASE_OUT }),
      run(right, [{ translate: '0px 0px', scale: '1' }, { translate: `${gap}px 0px`,  scale: '1.12' }], { duration: 420, easing: EASE_OUT }),
    ]);
    await wait(140);

    // 4 — Reveal: sweep each half fully off its side.
    const offLeft = left.getBoundingClientRect().right + window.innerWidth * 0.15;
    const offRight = window.innerWidth - right.getBoundingClientRect().left + window.innerWidth * 0.15;
    await Promise.all([
      run(left,  [{ translate: `${-gap}px 0px`, rotate: '0deg', scale: '1.12' }, { translate: `${-gap - offLeft}px 0px`, rotate: '-6deg', scale: '1.25' }], { duration: 1000, easing: EASE_IN_OUT }),
      run(right, [{ translate: `${gap}px 0px`,  rotate: '0deg', scale: '1.12' }, { translate: `${gap + offRight}px 0px`, rotate: '6deg',  scale: '1.25' }], { duration: 1000, easing: EASE_IN_OUT }),
    ]);

    finish();
  };

  sequence().catch(finish);
})();
