import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initializeProjects(signal: AbortSignal) {
  const section = document.getElementById('projetos');
  if (!section) return () => {};
  const media = gsap.matchMedia();
  media.add({
    animate: '(prefers-reduced-motion: no-preference)',
    compact: '(max-width: 700px)',
  }, context => {
    if (!context.conditions?.animate) return;
    const panels = Array.from(section.querySelectorAll<HTMLElement>('.project'));
    const groups = context.conditions.compact ? panels.map(panel => [panel]) : [panels];
    for (const group of groups) {
      gsap.fromTo(group.map(panel => panel.querySelector('.project-visual')),
        {clipPath: 'inset(0 0 100% 0)'}, {
          clipPath: 'inset(0 0 0% 0)',
          duration: 1,
          stagger: .12,
          ease: 'none',
          scrollTrigger: {
            trigger: context.conditions.compact ? group[0] : section,
            start: 'top bottom',
            end: context.conditions.compact ? 'top 35%' : 'top 20%',
            scrub: .8,
            invalidateOnRefresh: true,
          },
        });
    }
  }, section);
  document.fonts.ready.then(() => { if (!signal.aborted) ScrollTrigger.refresh(); });
  return () => media.revert();
}
