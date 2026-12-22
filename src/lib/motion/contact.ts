import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initializeContact(signal: AbortSignal) {
  const section = document.getElementById('contato');
  if (!section) return () => {};
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const timeline = gsap.timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {
        id: 'contact-portal', trigger: section,
        start: 'top bottom', end: 'clamp(top 18%)',
        scrub: .8, invalidateOnRefresh: true,
      },
    });
    timeline
      .fromTo(section.querySelector('.portal-edge-top'), {scaleX: 0}, {scaleX: 1, duration: .25}, 0)
      .fromTo(section.querySelector('.portal-edge-right'), {scaleY: 0}, {scaleY: 1, duration: .25}, .15)
      .fromTo(section.querySelector('.portal-edge-bottom'), {scaleX: 0}, {scaleX: 1, duration: .25}, .3)
      .fromTo(section.querySelector('.portal-edge-left'), {scaleY: 0}, {scaleY: 1, duration: .25}, .45)
      .fromTo(section.querySelector('.contact-portal-image'), {clipPath: 'inset(12% 50% 12% 50%)'},
        {clipPath: 'inset(0% 0% 0% 0%)', duration: .85}, .1)
      .fromTo(section.querySelector('h2'), {y: 12}, {y: 0, duration: .6}, .05);
  }, section);
  // A late image load must not restore the old position during anchor scrolling.
  const refresh = () => { if (!signal.aborted) ScrollTrigger.refresh(true); };
  document.fonts.ready.then(refresh);
  section.querySelectorAll('img').forEach(image => {
    if (!image.complete) image.addEventListener('load', refresh, {once: true, signal});
  });
  return () => media.revert();
}
