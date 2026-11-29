// Menu only. Section placeholders are intentionally removed from the first release.
const drawer = document.querySelector<HTMLElement>('#drawer');
const scrim = document.querySelector<HTMLElement>('#scrim');
const menuButton = document.querySelector<HTMLButtonElement>('#open-menu');
const closeButton = document.querySelector<HTMLButtonElement>('#close-menu');

if (drawer && scrim && menuButton && closeButton) {
  let lastFocus: HTMLElement = menuButton;
  let menuOpen = false;
  const setMenu = (open: boolean) => {
    menuOpen = open;
    drawer.classList.toggle('visible', open);
    scrim.classList.toggle('visible', open);
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.inert = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    if (open) {
      lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : menuButton;
      closeButton.focus();
    } else lastFocus.focus();
  };
  menuButton.addEventListener('click', () => setMenu(true));
  closeButton.addEventListener('click', () => setMenu(false));
  scrim.addEventListener('click', () => setMenu(false));
  drawer.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (!menuOpen) return;
    if (event.key === 'Escape') { event.preventDefault(); setMenu(false); }
    if (event.key === 'Tab') {
      const focusable = [...drawer.querySelectorAll<HTMLElement>('button:not([disabled]),a[href]')];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
}
export {};
