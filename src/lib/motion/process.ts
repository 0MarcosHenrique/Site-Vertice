import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initializeProcess(signal: AbortSignal) {
  const section = document.getElementById('processo');
  const stage = section?.querySelector<HTMLElement>('.process-stage');
  const canvas = stage?.querySelector('canvas');
  if (!section || !stage || !canvas) return () => {};
  const media = gsap.matchMedia();
  media.add('(min-width: 1100px) and (min-height: 740px) and (prefers-reduced-motion: no-preference)', () => {
    const context = canvas.getContext('2d');
    if (!context) return;
    let alive = true;
    let loading = false;
    section.classList.add('has-process-sequence');
    let target = 0;
    const cache = new Map<number, HTMLImageElement>();
    const pending = new Set<number>();
    const steps = Array.from(stage.querySelectorAll('li'));
    const header = document.querySelector<HTMLElement>('.site-header');
    const clock = { progress: 0 };

    function draw() {
      if (!alive || !cache.size) return;
      const lower = Math.floor(target);
      const upper = Math.ceil(target);
      const nearest = [...cache.keys()].sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0];
      const first = cache.get(lower) ?? cache.get(nearest)!;
      context!.globalAlpha = 1;
      context!.drawImage(first, 0, 0);
      if (cache.has(lower) && cache.has(upper) && lower !== upper) {
        context!.globalAlpha = target - lower;
        context!.drawImage(cache.get(upper)!, 0, 0);
        context!.globalAlpha = 1;
      }
      canvas!.dataset.frame = String(Math.round(target));
      section!.classList.add('has-process-sequence');
    }
    function request(index: number) {
      if (index < 0 || index > 31 || cache.has(index) || pending.has(index)) return;
      pending.add(index);
      const image = new Image();
      image.src = `/images/process/frame-${String(index).padStart(2, '0')}.webp`;
      image.decode().then(() => {
        pending.delete(index);
        if (!alive) return;
        cache.set(index, image);
        // Keep only nearby decoded frames referenced by this section.
        while (cache.size > 6) {
          const farthest = [...cache.keys()].sort((a, b) => Math.abs(b - target) - Math.abs(a - target))[0];
          cache.delete(farthest);
        }
        draw();
      }).catch(() => { pending.delete(index); });
    }
    function update(progress: number) {
      target = progress * 31;
      const bar = stage!.querySelector<HTMLElement>('.process-progress span');
      if (bar) bar.style.transform = `scaleX(${progress})`;
      const index = Math.floor(target);
      if (loading) for (const item of [index, index + 1, index - 1, index + 2]) request(item);
      const active = progress < .32 ? 0 : progress < .67 ? 1 : 2;
      steps.forEach((step, i) => {
        if (i === active) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
      draw();
    }
    const tween = gsap.to(clock, {
      progress: 1, ease: 'none',
      onUpdate: () => update(clock.progress),
      scrollTrigger: {
        id: 'process-sequence', trigger: stage,
        start: () => `top top+=${(header?.offsetHeight ?? 96) + 16}`,
        end: () => `+=${Math.round(innerHeight * 2.2)}`,
        pin: true, scrub: .9, invalidateOnRefresh: true,
      },
    });
    tween.progress(tween.scrollTrigger?.progress ?? 0);
    update(clock.progress);
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      loading = true;
      update(clock.progress);
    }, {rootMargin: '600px'});
    observer.observe(stage);
    return () => {
      alive = false;
      observer.disconnect();
      stage.querySelector<HTMLElement>('.process-progress span')?.style.removeProperty('transform');
      cache.clear();
      steps.forEach(step => step.removeAttribute('aria-current'));
      section.classList.remove('has-process-sequence');
    };
  }, section);
  document.fonts.ready.then(() => { if (!signal.aborted) ScrollTrigger.refresh(); });
  return () => media.revert();
}
