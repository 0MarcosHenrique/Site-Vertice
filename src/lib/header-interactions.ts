export function initializeHeader(signal: AbortSignal) {
  const header = document.querySelector<HTMLElement>('.site-header');
  const nav = document.querySelector<HTMLElement>('.desktop-nav');
  const indicator = nav?.querySelector<HTMLElement>('.nav-indicator');
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.desktop-nav a'));
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const menu = document.querySelector<HTMLDialogElement>('#mobile-menu');
  const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
  const mobileLinks = Array.from(menu?.querySelectorAll<HTMLAnchorElement>('nav a') ?? []);
  let active = -1;
  let frame = 0;
  let closeTimer = 0;
  let destination: HTMLElement | null = null;
  let previousOverflow = '';

  function updateNavigation() {
    frame = 0;
    const line = Math.max(window.innerHeight * .3, (header?.offsetHeight ?? 0) + 32);
    const tops = sections.map(section => section?.getBoundingClientRect().top ?? Infinity);
    let next = tops.findLastIndex(top => top <= line);
    // A small dead band prevents a boundary from switching back and forth.
    if (next > active && tops[next] > line - 12) next = active;
    if (next < active && tops[active] < line + 12) next = active;
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) next = links.length - 1;
    active = next;
    for (const [index, link] of links.entries()) {
      for (const item of [link, mobileLinks[index]]) {
        if (index === active) item?.setAttribute('aria-current', 'location');
        else item?.removeAttribute('aria-current');
      }
    }
    if (!nav || !indicator) return;
    indicator.classList.toggle('is-visible', active >= 0);
    if (active < 0) return;
    const box = links[active].getBoundingClientRect();
    const parent = nav.getBoundingClientRect();
    indicator.style.transform = `translateX(${box.left - parent.left}px)`;
    indicator.style.width = `${box.width}px`;
  }
  function scheduleNavigation() {
    if (!frame) frame = requestAnimationFrame(updateNavigation);
  }
  window.addEventListener('scroll', scheduleNavigation, {passive: true, signal});
  window.addEventListener('resize', scheduleNavigation, {signal});
  const resize = new ResizeObserver(scheduleNavigation);
  sections.forEach(section => { if (section) resize.observe(section); });
  if (nav) resize.observe(nav);
  document.fonts.ready.then(() => { if (!signal.aborted) scheduleNavigation(); });
  updateNavigation();

  function closeMenu() {
    if (!menu?.open || closeTimer) return;
    menu.dataset.closing = '';
    const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180;
    closeTimer = window.setTimeout(() => {
      closeTimer = 0;
      menu.close();
    }, delay);
  }
  if (menu && toggle) {
    toggle.hidden = false;
    document.documentElement.classList.add('has-menu');
    toggle.addEventListener('click', () => {
      destination = null;
      delete menu.dataset.closing;
      previousOverflow = document.body.style.overflow;
      menu.showModal();
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }, {signal});
    menu.querySelector('[data-close-menu]')?.addEventListener('click', closeMenu, {signal});
    menu.addEventListener('cancel', event => { event.preventDefault(); closeMenu(); }, {signal});
    menu.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const items = Array.from(menu.querySelectorAll<HTMLElement>('button, a[href]'));
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }, {signal});
    menu.addEventListener('close', () => {
      clearTimeout(closeTimer);
      closeTimer = 0;
      delete menu.dataset.closing;
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = previousOverflow;
      if (destination) {
        destination.setAttribute('tabindex', '-1');
        destination.focus({preventScroll: true});
        destination = null;
      } else toggle.focus({preventScroll: true});
    }, {signal});
    mobileLinks.forEach(link => link.addEventListener('click', () => {
      destination = document.getElementById(link.hash.slice(1));
      closeMenu();
    }, {signal}));
    const desktop = matchMedia('(min-width: 701px)');
    desktop.addEventListener('change', () => { if (desktop.matches) closeMenu(); }, {signal});
  }
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(closeTimer);
    resize.disconnect();
    if (menu?.open) menu.close();
    document.body.style.overflow = previousOverflow;
  };
}
