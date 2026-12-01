// Accessible date picker; only published dates are clickable.
// Date links navigate to static Astro pages, not to a JavaScript-only mock.
const openButton = document.querySelector<HTMLButtonElement>('#open-calendar');
const dialog = document.querySelector<HTMLElement>('#calendar-dialog');
const scrim = document.querySelector<HTMLElement>('#calendar-scrim');
const closeButton = document.querySelector<HTMLButtonElement>('#calendar-close');

if (openButton && dialog && scrim && closeButton) {
  const control = { openButton, dialog, scrim, closeButton };
  let open = false;
  let returnFocus: HTMLElement = openButton;
  const panels = Array.from(dialog.querySelectorAll<HTMLElement>('.calendar-panel'));
  const prev = dialog.querySelector<HTMLButtonElement>('#calendar-prev');
  const next = dialog.querySelector<HTMLButtonElement>('#calendar-next');
  const label = dialog.querySelector<HTMLElement>('#calendar-month-name');
  let monthIndex = Math.max(0, panels.findIndex(p => !p.hidden));
  const monthNames = ['November 2026', 'December 2026'];

  const selectMonth = (index: number) => {
    monthIndex = Math.max(0, Math.min(panels.length - 1, index));
    panels.forEach((panel, i) => { panel.hidden = i !== monthIndex; });
    if (label) label.textContent = monthNames[monthIndex] ?? '';
    if (prev) prev.disabled = monthIndex === 0;
    if (next) next.disabled = monthIndex === panels.length - 1;
  };
  selectMonth(monthIndex);
  // The live homepage can advance even before a scheduled static build.
  document.addEventListener('advent:show-month', (event: Event) => {
    const month = (event as CustomEvent<string>).detail;
    const newIndex = panels.findIndex(panel => panel.dataset.calendarMonth === month);
    if (newIndex >= 0) selectMonth(newIndex);
  });
  prev?.addEventListener('click', () => selectMonth(monthIndex - 1));
  next?.addEventListener('click', () => selectMonth(monthIndex + 1));

  const setOpen = (value: boolean) => {
    if (open === value) return;
    open = value;
    control.dialog.classList.toggle('visible', open);
    control.scrim.classList.toggle('visible', open);
    control.dialog.setAttribute('aria-hidden', String(!open));
    control.dialog.inert = !open;
    control.openButton.setAttribute('aria-expanded', String(open));
    if (open) {
      returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : control.openButton;
      control.closeButton.focus();
    } else returnFocus.focus();
  };
  control.openButton.addEventListener('click', () => setOpen(true));
  control.closeButton.addEventListener('click', () => setOpen(false));
  control.scrim.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', event => {
    if (!open) return;
    if (event.key === 'Escape') { event.preventDefault(); setOpen(false); return; }
    if (event.key === 'Tab') {
      const focusable = Array.from(control.dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'))
        .filter(el => !el.closest('[hidden]'));
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
}
export {};
