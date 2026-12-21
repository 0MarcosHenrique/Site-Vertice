import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initializeStudio(signal: AbortSignal) {
  const section = document.getElementById('estudio');
  if (!section) return () => {};
  const media = gsap.matchMedia();
  media.add({
    animate: '(prefers-reduced-motion: no-preference)',
    compact: '(max-width: 700px)',
  }, context => {
    if (!context.conditions?.animate) return;
    const compact = context.conditions.compact;
    const timeline = gsap.timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {
        trigger: section,
        start: 'top 85%',
        end: 'top 35%',
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });
    timeline
      .fromTo(section.querySelector('.rule'), {scaleX: 0}, {scaleX: 1, duration: .6}, 0)
      .fromTo(section.querySelectorAll('.studio-line'), {yPercent: 105},
        {yPercent: 0, duration: .72, stagger: .16}, .06)
      .fromTo(section.querySelector('.studio-media .media-slot'), {clipPath: 'inset(0 0 100% 0)'},
        {clipPath: 'inset(0 0 0% 0)', duration: 1.04}, .04)
      .fromTo(section.querySelectorAll('.studio-copy p, .studio-copy .text-link, .studio-media figcaption'),
        {opacity: 0, y: 12},
        {opacity: 1, y: 0, duration: .65, stagger: .09}, .22);

    const photo = section.querySelector<HTMLImageElement>('.studio-media img');
    if (photo && !compact) {
      gsap.set(photo.parentElement, {overflow: 'hidden'});
      gsap.fromTo(photo, {scale: 1.06, yPercent: -2}, {
        scale: 1.06, yPercent: 2, ease: 'none',
        scrollTrigger: {trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1},
      });
    }
  }, section);
  // ScrollTrigger handles viewport changes. Font metrics can settle later.
  document.fonts.ready.then(() => {
    if (!signal.aborted) ScrollTrigger.refresh();
  });
  return () => media.revert();
}
