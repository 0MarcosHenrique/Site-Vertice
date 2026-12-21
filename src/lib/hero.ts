import { heroConfig, selectQuality } from './hero-config';
import type { GenesisController } from '@/components/three/ResidenceGenesis';
import type { mountHero } from '@/components/three/HeroScene';

type State = 'poster' | 'loading' | 'ready' | 'playing' | 'paused' | 'complete' | 'fallback' | 'error';

function qualityForDevice() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (heroConfig.quality === 'static' || nav.connection?.saveData || !window.WebGL2RenderingContext) return 'static';
  const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!context) return 'static';
  context.getExtension('WEBGL_lose_context')?.loseContext();
  if (heroConfig.quality !== 'auto') return heroConfig.quality;
  return selectQuality(nav.hardwareConcurrency || 4, nav.deviceMemory ?? 8,
    innerWidth * innerHeight * devicePixelRatio ** 2, matchMedia('(pointer: coarse)').matches);
}

export function startHero(hero: HTMLElement) {
  const host = hero.querySelector<HTMLElement>('.hero-scene')!;
  const skip = hero.querySelector<HTMLButtonElement>('.skip-intro')!;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const { signal } = listeners;
  const menu = document.querySelector<HTMLDialogElement>('#mobile-menu');
  let state: State = 'poster';
  let inside = false;
  let active = false;
  let prepared = false;
  let generation = 0;
  let controller: GenesisController | null = null;
  let scene: ReturnType<typeof mountHero> | undefined;
  let elapsed = 0;
  let end = 0;
  let attempts = 0;
  let timeout = 0;

  function show(next: State) {
    state = next;
    hero.dataset.state = next;
    const hide = next !== 'playing' && next !== 'paused' && next !== 'loading';
    if (hide && document.activeElement === skip) hero.focus({ preventScroll: true });
    skip.hidden = hide;
  }

  function dispose() {
    generation++;
    clearTimeout(timeout);
    controller = null;
    prepared = false;
    scene?.dispose();
    scene = undefined;
  }

  function finishStatic(next: 'fallback' | 'complete') {
    show(next);
    hero.dataset.static = 'true';
    dispose();
  }

  function sync() {
    active = inside && !document.hidden && !menu?.open;
    if (media.matches) return finishStatic('complete');
    if (state === 'poster' && active) void load();
    if (!scene) return;
    if (prepared && controller && state !== 'complete') {
      if (active && state !== 'playing') {
        show('playing');
        controller.play();
      } else if (!active && state === 'playing') {
        show('paused');
        controller.pause();
      }
    }
    scene.render(active, state === 'playing');
  }

  async function load() {
    const id = ++generation;
    show('loading');
    const failure = (reason: string) => {
      if (id !== generation) return;
      // A context loss invalidates PMREM and depth targets. Recreate once at
      // the last reported time, retaining the still behind the new canvas.
      if (import.meta.env.DEV) console.warn(reason);
      show('error');
      dispose();
      if (reason.includes('Contexto') && !attempts++ && !(end && elapsed >= end)) {
        timeout = window.setTimeout(() => { show('poster'); sync(); }, 850);
      } else finishStatic('fallback');
    };
    try {
      const quality = qualityForDevice();
      if (quality === 'static') return finishStatic('fallback');
      hero.dataset.quality = quality;
      timeout = window.setTimeout(() => failure('timeout'), 45000);
      // Astro injects React Refresh only on routes with hydrated islands.
      if (import.meta.env.DEV) await import('@vitejs/plugin-react/preamble');
      const { mountHero } = await import('@/components/three/HeroScene');
      if (id !== generation) return;
      scene = mountHero(host, quality, {
        failure,
        controller(value) {
          if (id === generation) controller = value;
        },
        ready() {
          if (id !== generation || !controller) return;
          clearTimeout(timeout);
          prepared = true;
          if (elapsed) controller.seek(elapsed);
          show('ready');
          requestAnimationFrame(() => { if (id === generation) sync(); });
        },
        progress(time, duration) {
          if (id !== generation) return;
          if (time >= .6 && elapsed < .6) hero.dataset.draw = '';
          elapsed = time;
          end = duration;
          if (time >= duration && state !== 'complete') {
            show('complete');
            scene?.render(active, false);
          }
        },
      });
      scene.render(active, false);
    } catch (error) { failure(String(error)); }
  }

  skip.addEventListener('click', () => {
    if (prepared && controller && end) controller.seek(end);
    else finishStatic('complete');
  }, { signal });
  media.addEventListener('change', sync, { signal });
  document.addEventListener('visibilitychange', sync, { signal });
  menu?.addEventListener('toggle', sync, { signal });
  // Anchor links stop at the site's scroll padding, with only the header
  // and a narrow seam of the previous section still in view.
  let offset = 0;
  let observer: IntersectionObserver;
  const header = () => hero.toggleAttribute('data-top', scrollY < hero.offsetHeight - offset);
  const observe = () => {
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const next = Math.min(Math.ceil(innerHeight / 3), Math.ceil(padding) + 1);
    if (next !== offset) {
      observer?.disconnect();
      offset = next;
      observer = new IntersectionObserver(([entry]) => {
        inside = entry.isIntersecting;
        sync();
      }, { rootMargin: '-' + offset + 'px 0px 0px' });
      observer.observe(hero);
    }
    header();
  };
  observe();
  window.addEventListener('scroll', header, { passive: true, signal });
  window.addEventListener('resize', observe, { signal });
  window.addEventListener('pageshow', event => {
    if (event.persisted) inside = hero.getBoundingClientRect().bottom > offset;
    sync();
  }, { signal });
  const disposeAll = () => {
    observer.disconnect();
    listeners.abort();
    dispose();
  };
  window.addEventListener('pagehide', event => {
    if (!event.persisted) disposeAll();
    else { inside = false; sync(); }
  }, { signal });
  return disposeAll;
}
