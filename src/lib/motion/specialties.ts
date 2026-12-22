import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initializeSpecialties(signal: AbortSignal) {
  const section = document.getElementById('especialidades');
  const stage = section?.querySelector<HTMLElement>('.specialty-stage');
  if (!section || !stage) return () => {};
  const media = gsap.matchMedia();
  media.add('(min-width: 1100px) and (min-height: 740px) and (prefers-reduced-motion: no-preference)', () => {
    section.classList.add('is-sequenced');
    const scenes = Array.from(stage.querySelectorAll<HTMLElement>('.specialty-scene'));
    const steps = stage.querySelectorAll('.specialty-progress li');
    const header = document.querySelector<HTMLElement>('.site-header');
    const offset = () => (header?.offsetHeight ?? 96) + 16;
    const prepare = () => stage.style.setProperty('--specialty-offset', `${offset()}px`);
    prepare();
    gsap.set(scenes.slice(1), {opacity: 0});
    gsap.set(steps, {opacity: .35});
    gsap.set(steps[0], {opacity: 1});
    const timeline = gsap.timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {
        id: 'specialties-sequence',
        trigger: stage,
        start: () => `top top+=${offset()}`,
        end: () => `+=${Math.round(window.innerHeight * 2.25)}`,
        pin: true,
        scrub: .9,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onRefreshInit: prepare,
      },
    });
    timeline
      .fromTo(scenes[0].querySelector('.specialty-scene-media'),
        {clipPath: 'inset(8% 16% 8% 16%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: .35}, 0)
      .fromTo(scenes[0].querySelector('.specialty-scene-title'),
        {opacity: 0, y: 12}, {opacity: 1, y: 0, duration: .24}, .06)
      .fromTo(scenes[0].querySelector('.specialty-scene-copy'),
        {opacity: 0, y: 8}, {opacity: 1, y: 0, duration: .24}, .12)
      .fromTo(stage.querySelector('.specialty-progress-fill'),
        {scaleY: 0}, {scaleY: 1, duration: 3}, 0);
    for (const index of [1, 2]) {
      const at = index === 1 ? .9 : 1.95;
      timeline
        .to(scenes[index - 1], {opacity: 0, duration: .2}, at)
        .to(scenes[index - 1].querySelector('.specialty-scene-media'),
          {clipPath: 'inset(4% 12% 4% 12%)', duration: .25}, at)
        .to(steps[index - 1], {opacity: .35, duration: .2}, at)
        .to(scenes[index], {opacity: 1, duration: .2}, at + .05)
        .fromTo(scenes[index].querySelector('.specialty-scene-media'),
          {clipPath: 'inset(0% 0% 100% 0%)'},
          {clipPath: 'inset(0% 0% 0% 0%)', duration: .35}, at + .05)
        .fromTo(scenes[index].querySelector('.specialty-scene-title'),
          {opacity: 0, y: 12}, {opacity: 1, y: 0, duration: .22}, at + .2)
        .fromTo(scenes[index].querySelector('.specialty-scene-copy'),
          {opacity: 0, y: 8}, {opacity: 1, y: 0, duration: .22}, at + .26)
        .to(steps[index], {opacity: 1, duration: .2}, at + .15);
    }
    return () => {
      section.classList.remove('is-sequenced');
      stage.style.removeProperty('--specialty-offset');
    };
  }, section);
  // Defer layout refreshes until scrolling settles, including native anchors.
  const refresh = () => { if (!signal.aborted) ScrollTrigger.refresh(true); };
  document.fonts.ready.then(refresh);
  section.querySelectorAll('img').forEach(image => {
    if (!image.complete) image.addEventListener('load', refresh, {once: true, signal});
  });
  return () => media.revert();
}
