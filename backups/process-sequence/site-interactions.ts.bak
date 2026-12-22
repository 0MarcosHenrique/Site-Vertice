import { initializeHeader } from '@/lib/header-interactions';
import { initializeStudio } from '@/lib/motion/studio';
import { initializeProjects } from '@/lib/motion/projects';
import { initializeSpecialties } from '@/lib/motion/specialties';

function initialize() {
const listeners = new AbortController();
const { signal } = listeners;
const disposeHeader = initializeHeader(signal);
const disposeStudio = initializeStudio(signal);

const disposeProjects = initializeProjects(signal);
const disposeSpecialties = initializeSpecialties(signal);

return () => {
  disposeSpecialties(); disposeStudio(); disposeHeader(); disposeProjects(); listeners.abort(); document.body.style.overflow = '';
};
}
let cleanup = initialize();
window.addEventListener('pagehide', () => cleanup());
window.addEventListener('pageshow', event => { if (event.persisted) cleanup = initialize(); });
