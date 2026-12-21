import type {FrameStats} from './ResidencePerformance';
import type {QualityChoice} from '@/lib/three/residence-quality';
import styles from './residence.module.scss';

export function ResidenceDiagnostics({stats,state,quality,measuring,onToggle}:{
  stats:FrameStats|null;state:string;quality:QualityChoice;measuring:boolean;onToggle:(enabled:boolean)=>void;
}){
  return <details className={styles.inspector} open={measuring} onToggle={e=>onToggle(e.currentTarget.open)}>
    <summary>Métricas de renderização</summary>
    <div className={styles.stageGrid}>
      <span>{state} · {quality.toUpperCase()}</span>
      {stats&&<>
        <span>{stats.ms?(1000/stats.ms).toFixed(1):'—'} FPS · {stats.ms?.toFixed(2)??'—'} ms</span>
        <span>GPU {stats.gpu===null?'indisponível':stats.gpu.toFixed(2)+' ms'}</span>
        <span>DPR {stats.dpr.toFixed(2)}</span>
        <span>{stats.calls} chamadas de desenho</span>
        <span>{stats.triangles} triângulos · {stats.lines} linhas</span>
        <span>{stats.geometries} geometrias · {stats.materials} materiais</span>
        <span>{stats.textures} texturas · {stats.programs} programas</span>
      </>}
    </div>
    <small>Última amostra do quadro completo. Materiais incluem profundidade e objetos ocultos. A GPU depende do suporte do navegador.</small>
  </details>;
}
