/* Mobile menu: toggle, Escape to close, close on link click, focus management. */

export function initNav() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.getElementById(toggle?.getAttribute('aria-controls'));
  if (!toggle || !menu) return;

  const label = toggle.querySelector('.visually-hidden');
  const desktop = window.matchMedia('(min-width: 1024px)');
  menu.inert = true;

  const setOpen = (open, { restoreFocus = true } = {}) => {
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Close menu' : 'Open menu';
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    document.documentElement.classList.toggle('menu-open', open);
    document.dispatchEvent(new CustomEvent('menu:toggle', { detail: { open } }));
    if (open) focusFirst();
    else if (restoreFocus) toggle.focus();
  };

  // The panel may still be mid-transition from visibility:hidden (e.g. the
  // reduced-motion 0.01ms override), so retry for a few frames.
  const focusFirst = (tries = 10) => {
    const link = menu.querySelector('a');
    link?.focus();
    if (link && document.activeElement !== link && tries > 0) {
      requestAnimationFrame(() => focusFirst(tries - 1));
    }
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false, { restoreFocus: false }); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false);
  });
  desktop.addEventListener('change', (e) => { if (e.matches) setOpen(false, { restoreFocus: false }); });
}
