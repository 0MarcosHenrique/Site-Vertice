import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { ViewCommand } from './PublicResidenceCanvas';
import { useResidenceVisibility } from './useResidenceVisibility';
import styles from './public-study.module.scss';

const Scene = lazy(() => import('./PublicResidenceCanvas'));
const Technical = import.meta.env.DEV ? lazy(() => import('./ResidenceViewer')) : null;

class StudyBoundary extends Component<{ children: ReactNode; failure: (reason: string) => void }, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  componentDidCatch() { this.props.failure('Não foi possível abrir a cena 3D neste dispositivo.'); }
  render() { return this.state.failed ? null : this.props.children; }
}

function PublicStudy() {
  const [interactive, setInteractive] = useState(false);
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [generation, setGeneration] = useState(0);
  const [command, setCommand] = useState<ViewCommand>({action: 'reset', revision: 0});
  const stage = useRef<HTMLDivElement>(null);
  const {visible} = useResidenceVisibility(stage, true);
  const ready = useCallback(() => setState(current => current === 'loading' ? 'ready' : current), []);
  const failure = useCallback((reason: string) => {setMessage(reason); setState('error');}, []);
  useEffect(() => setInteractive(true), []);
  useEffect(() => {
    if (state !== 'loading') return;
    const timer = window.setTimeout(() => failure('O carregamento demorou mais que o esperado. Tente novamente.'), 25000);
    return () => clearTimeout(timer);
  }, [state, failure]);
  function open() {
    setMessage('');
    setCommand(previous => ({ action: 'reset', revision: previous.revision + 1 }));
    setGeneration(value => value + 1);
    setState('loading');
  }
  function navigate(action: ViewCommand['action']) {
    setCommand(previous => ({action, revision: previous.revision + 1}));
  }
  const active = state === 'ready' || state === 'loading';
  return <section className={styles.experience} aria-label="Estudo interativo da residência">
    <p id="study-description" className={styles.description}>Estudo conceitual de uma residência de dois pavimentos, com lajes em balanço, ripados verticais e fachada envidraçada.</p>
    <div className={styles.stage} ref={stage} tabIndex={state === 'ready' ? 0 : -1}
      role="group" aria-describedby="study-description"
      aria-label="Cena 3D. Arraste ou use as setas para girar. Use mais e menos para zoom ou Home para restaurar."
      onKeyDown={event => {
        if (event.target !== event.currentTarget || state !== 'ready') return;
        const action = event.key === 'Home' ? 'reset' : ['+', '='].includes(event.key) ? 'in' : event.key === '-' ? 'out'
          : event.key === 'ArrowLeft' ? 'left' : event.key === 'ArrowRight' ? 'right'
          : event.key === 'ArrowUp' ? 'up' : event.key === 'ArrowDown' ? 'down' : null;
        if (action) {event.preventDefault(); navigate(action);}
      }}>
      <img className={styles.preview} src="/images/hero/genesis-1920.webp" width="1920" height="1080"
        alt="Estudo conceitual de residência de dois pavimentos, com lajes em balanço, ripados e grandes superfícies envidraçadas."
        hidden={state === 'ready'} />
      {active && <StudyBoundary key={generation} failure={failure}>
        <Suspense fallback={null}><Scene command={command} suspended={!visible} ready={ready} failure={failure} /></Suspense>
      </StudyBoundary>}
    </div>
    {(state === 'idle' || state === 'error') && <div className={styles.opening}>
      <p>{state === 'error' ? message : 'Explore a residência em três dimensões.'}</p>
      <button className={styles.goldButton} disabled={!interactive} onClick={open}>{state === 'error' ? 'Tentar novamente' : 'Abrir experiência 3D'}</button>
    </div>}
    <p className={styles.status} role="status" aria-live="polite">{state === 'loading' ? 'Preparando a residência…' : state === 'error' ? 'Prévia disponível. Você também pode voltar ao site.' : ''}</p>
    <div className={styles.bottom}>
      <div><p>Residência VÉRTICE</p><small>Estudo conceitual · Arquitetura, construção e interiores</small></div>
      <div className={styles.controls} role="group" aria-label="Controles da residência">
        <button className={styles.goldButton} disabled={state !== 'ready'} onClick={() => navigate('reset')}>Restaurar vista</button>
        <button className={styles.goldButton} disabled={state !== 'ready'} aria-label="Aproximar" onClick={() => navigate('in')}>+</button>
        <button className={styles.goldButton} disabled={state !== 'ready'} aria-label="Afastar" onClick={() => navigate('out')}>−</button>
      </div>
      <p className={styles.hint}>Arraste para girar · Use a roda do mouse ou o gesto de pinça para zoom</p>
    </div>
  </section>;
}

export default function ResidenceStudy() {
  const [technical, setTechnical] = useState(false);
  useEffect(() => {
    if (import.meta.env.DEV) setTechnical(new URLSearchParams(location.search).get('tecnico') === '1');
  }, []);
  if (Technical && technical) return <div className={styles.technical}>
    <a href="/estudo-residencia/">Voltar à apresentação</a>
    <Suspense fallback={<p>Carregando ferramentas…</p>}><Technical /></Suspense>
  </div>;
  return <PublicStudy />;
}
