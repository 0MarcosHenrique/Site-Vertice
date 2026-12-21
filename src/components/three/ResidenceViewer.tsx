import { Component, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { VisualMode } from './ResidenceModel';
import perfStyles from './performance.module.scss';
import styles from './residence.module.scss';
import { residenceViews, type ResidenceView } from '@/lib/three/residence-views';
import {constructionStages,type StageId} from '@/lib/three/residence-stages';
import {createResidenceAssemblies} from '@/lib/three/residence-architecture';
import {genesisDuration,type GenesisCategory,type GenesisRepresentation,type GenesisVisibility} from '@/lib/three/residence-genesis';
import type {GenesisController} from './ResidenceGenesis';
import {defaultMaterializationOptions} from '@/lib/three/residence-materialization';
import {defaultCinematicOptions,cinematicPresets,type CinematicPreset} from '@/lib/three/residence-cinematic';
import {defaultEnvironmentOptions,environmentPresets,type EnvironmentOptions} from '@/lib/three/residence-environment';
import {cameraPresets,defaultChoreographyOptions,type ChoreographyOptions} from '@/lib/three/residence-choreography';
import {directions,gardens,gardenOptions,artLight,type Direction,type Garden} from '@/lib/three/residence-art-presets';
import {profiles,type QualityChoice} from '@/lib/three/residence-quality';
import {ResidenceDiagnostics} from './ResidenceDiagnostics';
import type {FrameStats} from './ResidencePerformance';
import {useResidenceVisibility} from './useResidenceVisibility';
const Scene = lazy(() => import('./ResidenceCanvas'));
const components=createResidenceAssemblies();

function StaticResidence(){
  return <img src="/images/hero/residence-768.webp" width="1672" height="941"
    srcSet="/images/hero/residence-768.webp 768w, /images/hero/residence-1280.webp 1280w, /images/hero/residence-1672.webp 1672w"
    sizes="(max-width: 1600px) 100vw, 1600px" alt="Residência finalizada ao entardecer, com ripas verticais e fachada envidraçada."
    style={{width:'100%',height:'100%',objectFit:'contain',background:'#111210'}}/>;
}
class SceneBoundary extends Component<{ children: ReactNode; onFailure:(reason:string)=>void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error:Error){ console.error(error);this.props.onFailure('Falha ao abrir a cena.'); }
  render() { return this.state.failed ? <StaticResidence/> : this.props.children; }
}
export default function ResidenceViewer() {
  const [active, setActive] = useState(false);
  const [failure,setFailure]=useState('');
  const [generation,retry]=useState(0);
  const [dpr,changeDpr]=useState(1);
  const [prepared,setPrepared]=useState(false);
  const onPrepared=useCallback(()=>setPrepared(true),[]);
  const [ready,setReady]=useState(false);
  const [measuring,setMeasuring]=useState(false);
  const [stats,setStats]=useState<FrameStats|null>(null);
  const [playing,setPlaying]=useState(false);
  const pendingSeek=useRef<number|null>(null);
  const stage=useRef<HTMLDivElement>(null);
  const onReady=useCallback(()=>setReady(true),[]);
  const [unavailable, setUnavailable] = useState(false);
  const supported = useRef<boolean | null>(null);
  const [mode, setMode] = useState<VisualMode>('solid');
  const perf=mode==='performance';
  const [quality,setQuality]=useState<QualityChoice>('ultra');
  const [optimized,setOptimized]=useState(true);
  const [adaptive,setAdaptive]=useState(false);
  const {visible,reduced}=useResidenceVisibility(stage,perf&&active);
  const still=perf&&((optimized&&quality==='static')||reduced);
  const [formationFinish,setFormationFinish]=useState(false);
  const [previousIntensity,setPreviousIntensity]=useState(1);
  const [artIntensity,setArtIntensity]=useState(1);
  const lineIntensity=(mode==='art'||perf)?artIntensity:previousIntensity;
  const setLineIntensity=(mode==='art'||perf)?setArtIntensity:setPreviousIntensity;
  const [activeGroup,setActiveGroup]=useState('');
  const [presentation,setPresentation]=useState(false);
  const [matter,setMatter]=useState(defaultMaterializationOptions);
  const [storedCinematic,setStoredCinematic]=useState(defaultCinematicOptions);
  const [environmentLight,setEnvironmentLight]=useState(defaultCinematicOptions);
  const [storedEnvironment,setStoredEnvironment]=useState(defaultEnvironmentOptions);
  const [choreographyEnvironment,setChoreographyEnvironment]=useState(defaultEnvironmentOptions);
  const [choreographyLight,setChoreographyLight]=useState(defaultCinematicOptions);
  const art=mode==='art'||perf, directed=art||mode==='choreography';
  const [direction,setDirection]=useState<Direction>('noir');
  const [garden,setGarden]=useState<Garden>('low');
  const [artLighting,setArtLighting]=useState(()=>artLight('noir'));
  const [artCamera,setArtCamera]=useState(defaultChoreographyOptions);
  const [previousCamera,setPreviousCamera]=useState(defaultChoreographyOptions);
  const choreography=art?artCamera:previousCamera;
  const setChoreography=art?setArtCamera:setPreviousCamera;
  const selectDirection=(next:Direction)=>{
    setDirection(next);
    setGarden(next==='studio'?'bare':'low');
    setArtLighting({...artLight(next),refined:artLighting.refined});
  };
  const [cameraRestore,setCameraRestore]=useState(0);
  const artGarden=useMemo(()=>({
    ...gardenOptions(garden),lawn:garden!=='bare'&&direction==='realism'
  }),[garden,direction]);
  const environment=art?artGarden:mode==='choreography'?choreographyEnvironment:storedEnvironment;
  const setEnvironment=mode==='choreography'?setChoreographyEnvironment:setStoredEnvironment;
  const cinematic=art?artLighting:mode==='choreography'?choreographyLight:mode==='environment'?environmentLight:storedCinematic;
  const setCinematic=art?setArtLighting:mode==='choreography'?setChoreographyLight:mode==='environment'?setEnvironmentLight:setStoredCinematic;
  const duration=mode==='materialization'||mode==='cinematic'||mode==='environment'||directed?13:mode==='formation'?10:genesisDuration;
  useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setPresentation(false);};window.addEventListener('keydown',escape);return()=>window.removeEventListener('keydown',escape);},[]);
  const [hiddenStages,setHiddenStages]=useState<StageId[]>([]);
  const [isolated,setIsolated]=useState('');
  const [view, setView] = useState(0);
  const [preset, setPreset] = useState<ResidenceView>('presentation');
  const [genesisController,setGenesisController]=useState<GenesisController|null>(null);
  const [genesisTime,setGenesisTime]=useState(0);
  const [genesisSpeed,setGenesisSpeed]=useState(1);
  const [genesisRepresentation,setGenesisRepresentation]=useState<GenesisRepresentation>('cinematic');
  const [genesisVisibility,setGenesisVisibility]=useState<GenesisVisibility>({primary:true,secondary:true,detail:true});
  const onGenesisController=useCallback((controller:GenesisController|null)=>{
    // Only the newly mounted controller can consume a pending seek.
    if(controller&&pendingSeek.current!==null){
      controller.seek(pendingSeek.current);
      pendingSeek.current=null;
    }
    setGenesisController(controller);
  },[]);
  const onGenesisTime=useCallback((time:number,group?:string)=>{setGenesisTime(time);if(time>=13)setPlaying(false);setActiveGroup(group||'');},[]);
  useEffect(()=>{genesisController?.speed(genesisSpeed);},[genesisController,genesisSpeed]);
  const seekGenesis=(time:number)=>{setPlaying(false);genesisController?.seek(time);setGenesisTime(Math.max(0,Math.min(duration,time)));};
  const enterGenesis=()=>{setMode('genesis');setGenesisTime(0);selectView('presentation');};
  const selectView = (next: ResidenceView) => { if(directed)setChoreography(current=>({...current,control:'free'})); setPreset(next); setView(value => value + 1); };
  const onFailure=useCallback((reason:string)=>{setFailure(reason);setPlaying(false);},[]);
  const blocked=!!failure||still||unavailable;
  const displayQuality=optimized?quality:'ultra';
  const available=ready&&(!optimized||prepared);
  const state=failure?'Erro recuperável':still||unavailable?'Fallback':!active?'Aguardando abertura':
    !genesisController?'Carregando':!available?'Preparando recursos gráficos':genesisTime>=duration?'Concluída':
    playing&&visible?'Reproduzindo':genesisTime===0&&!playing?'Pronta':'Pausada';
  useEffect(()=>{
    if(!perf){setPlaying(false);pendingSeek.current=null;setStats(null);return;}
    if(!genesisController||still)return;
    if(playing&&visible&&!failure)genesisController.play();
    else genesisController.pause();
  },[perf,playing,visible,genesisController,still,failure]);
  useEffect(()=>{if(still){setReady(false);setPrepared(false);setPlaying(false);pendingSeek.current=genesisTime;}},[still,genesisTime]);
  const begin=()=>{
    if(perf&&!available)return;
    if(!perf){genesisController?.play();return;}
    stage.current?.scrollIntoView({block:'center',behavior:'instant'});
    setPlaying(true);
  };
  const restart=()=>{setPlaying(false);genesisController?.restart();};
  const recover=()=>{
    pendingSeek.current=genesisTime;setFailure('');setUnavailable(false);supported.current=null;
    setReady(false);setPrepared(false);retry(n=>n+1);setActive(true);
  };
  const toggleScene = () => {
    if (active) { setActive(false);setPlaying(false);setPresentation(false);setGenesisTime(0);setReady(false);setPrepared(false);pendingSeek.current=null;return; }
    if(still){setActive(true);return;}
    if (supported.current === null) {
      try {
        const context = document.createElement('canvas').getContext('webgl2');
        supported.current = !!context;
        context?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch { supported.current = false; }
    }
    if (!supported.current) { setUnavailable(true); return; }
    setFailure('');setUnavailable(false);setActive(true);
  };
  return <section className={styles.viewer} aria-label="Estudo tridimensional da residência">
    <div className={styles.toolbar}>
      <button onClick={toggleScene}>{active ? 'Encerrar 3D' : 'Abrir cena 3D'}</button>
      <button aria-pressed={mode === 'solid'} onClick={() => setMode('solid')}>Sólido</button>
      <button aria-pressed={mode === 'wireframe'} onClick={() => setMode('wireframe')}>Wireframe</button>
      {import.meta.env.DEV && <button aria-pressed={mode==='combined'} onClick={()=>setMode('combined')}>Combinado</button>}
      {import.meta.env.DEV && <button aria-pressed={mode==='genesis'} onClick={enterGenesis}>Architectural Genesis — Linhas</button>}
      {import.meta.env.DEV && <button aria-pressed={mode==='formation'} onClick={()=>{setMode('formation');setGenesisTime(0);selectView('presentation');}}>Architectural Genesis — Construção</button>}
      {import.meta.env.DEV && <button aria-pressed={mode==='materialization'} onClick={()=>{setMode('materialization');setGenesisTime(0);selectView('presentation');}}>Architectural Genesis — Materialização</button>}
      {import.meta.env.DEV && <button aria-pressed={mode==='cinematic'} onClick={()=>{setMode('cinematic');setGenesisTime(0);selectView('presentation');}}>Architectural Genesis — Cinematic Rendering</button>}
      {import.meta.env.DEV && <button aria-pressed={mode==='environment'} onClick={()=>{setMode('environment');setGenesisTime(0);selectView('presentation');}}>Architectural Genesis — Environment</button>}
      {import.meta.env.DEV && <button aria-pressed={mode==='choreography'} onClick={()=>{setMode('choreography');setGenesisTime(0);setPreset('presentation');setView(v=>v+1);setChoreography(c=>({...c,control:'cinematic'}));}}>Architectural Genesis — Camera Choreography</button>}
      {import.meta.env.DEV && <button aria-pressed={mode==='art'} onClick={()=>{
        if(mode==='art'){genesisController?.restart();return;}
        setMode('art');setGenesisTime(0);setPreset('presentation');setView(v=>v+1);
        setArtCamera({...defaultChoreographyOptions});
      }}>Architectural Genesis — Final Art Direction</button>}
      {import.meta.env.DEV && <button aria-pressed={perf} onClick={()=>{
        if(perf){restart();return;}
        setReady(false);setPrepared(false);setOptimized(true);setMode('performance');setGenesisTime(0);setPreset('presentation');setView(v=>v+1);
        setArtCamera({...defaultChoreographyOptions});
      }}>Architectural Genesis — Performance Engineering</button>}
      <button disabled={!active} onClick={() => selectView('front')}>Restaurar câmera</button>
    </div>
    {import.meta.env.DEV && (mode==='genesis'||mode==='formation'||mode==='materialization'||mode==='cinematic'||mode==='environment'||directed) && <fieldset className={styles.genesisControls}>
      <legend>Architectural Genesis — {perf?'Performance Engineering':art?'Final Art Direction':mode==='choreography'?'Camera Choreography':mode==='environment'?'Environment':mode==='cinematic'?'Cinematic Rendering':mode==='materialization'?'Materialização':mode==='formation'?'Construção':'Linhas'}</legend>
      <div className={styles.toolbar} role="group" aria-label="Reprodução das linhas">
        <button disabled={!genesisController||blocked||(perf&&!available)} onClick={begin}>Reproduzir</button>
        <button disabled={!genesisController} onClick={()=>{setPlaying(false);genesisController?.pause();}}>Pausar</button>
        <button disabled={!genesisController} onClick={restart}>Reiniciar</button>
        <button disabled={!genesisController} onClick={()=>seekGenesis(genesisTime-.5)}>− 0,5 s</button>
        <button disabled={!genesisController} onClick={()=>seekGenesis(genesisTime+.5)}>+ 0,5 s</button>
      </div>
      <label className={styles.genesisProgress}>Progresso <input aria-label="Progresso Genesis" type="range" min="0" max={duration} step="0.01" value={genesisTime} onChange={event=>seekGenesis(Number(event.target.value))} disabled={!genesisController}/><output>{genesisTime.toFixed(2)} / {duration.toFixed(2)} s</output></label>
      {(mode==='formation'||mode==='materialization'||mode==='cinematic'||mode==='environment'||directed)&&<div className={styles.genesisOptions}>
        {mode==='formation'&&<label>Superfícies <select value={formationFinish?'existing':'mono'} onChange={e=>setFormationFinish(e.target.value==='existing')}><option value="mono">Monocromática</option><option value="existing">Materiais existentes</option></select></label>}
        <label>Intensidade das linhas <input type="range" min="0" max="1.5" step=".05" value={lineIntensity} onChange={e=>setLineIntensity(Number(e.target.value))}/></label>
        <label><input type="checkbox" checked={lineIntensity>0} onChange={e=>setLineIntensity(e.target.checked?1:0)}/>Linhas visíveis</label>
        <output>Grupo: {activeGroup||'Traçado'}</output>
        <button onClick={()=>setPresentation(true)}>Apresentação em tela cheia</button>
      </div>}
      {perf&&<>
      <div className={styles.genesisOptions}>
        <label>Comparação <select value={optimized?'optimized':'baseline'} onChange={e=>{
          setPlaying(false);pendingSeek.current=genesisTime;setStats(null);
          setPrepared(false);setReady(false);setOptimized(e.target.value==='optimized');
        }}>
          <option value="optimized">Otimizada · 07</option><option value="baseline">Baseline · 06</option>
        </select></label>
        <label>Perfil gráfico <select disabled={!optimized} value={displayQuality} onChange={e=>setQuality(e.target.value as QualityChoice)}>
          {Object.entries(profiles).map(([key,p])=><option key={key} value={key}>{p.label}</option>)}
          <option value="static">Static Fallback</option>
        </select></label>
        <label><input type="checkbox" disabled={!optimized||still} checked={optimized&&adaptive} onChange={e=>setAdaptive(e.target.checked)}/>DPR adaptativo</label>
        <output aria-live="polite">{state}{!blocked&&active&&` · DPR ${dpr.toFixed(2)}`}</output>
      </div>
      <ResidenceDiagnostics stats={blocked?null:stats} state={state} quality={still?'static':displayQuality} measuring={measuring} onToggle={setMeasuring}/>
      </>}
      {art&&<div className={styles.genesisOptions}>
        <label>Direção artística <select value={direction} onChange={e=>selectDirection(e.target.value as Direction)}>{Object.entries(directions).map(([id,p])=><option key={id} value={id}>{p.label}</option>)}</select></label>
        <label>Materiais <select value={artLighting.refined?'art':'previous'} onChange={e=>setArtLighting({...artLighting,refined:e.target.value==='art'})}><option value="art">Refinados</option><option value="previous">Anteriores (05)</option></select></label>
        <label>Vegetação <select value={garden} onChange={e=>setGarden(e.target.value as Garden)}>{Object.entries(gardens).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      </div>}
      {directed&&<details className={styles.inspector} open><summary>Direção de câmera</summary><div className={styles.genesisOptions}>
        <label>Preset de câmera <select value={choreography.preset} onChange={e=>setChoreography({...choreography,preset:e.target.value as ChoreographyOptions['preset']})}>{Object.entries(cameraPresets).map(([id,p])=><option key={id} value={id}>{p.label}</option>)}</select></label>
        <label>Orientação final <select value={choreography.orientation} onChange={e=>setChoreography({...choreography,orientation:e.target.value as ChoreographyOptions['orientation']})}><option value="right">3/4 direita</option><option value="left">3/4 esquerda</option></select></label>
        <label>Intensidade do movimento <input type="range" min="0" max="1.5" step=".05" value={choreography.intensity} onChange={e=>setChoreography({...choreography,intensity:Number(e.target.value)})}/><output>{Math.round(choreography.intensity*100)}%</output></label>
        <label>Controle da câmera <select value={choreography.control} onChange={e=>setChoreography({...choreography,control:e.target.value as ChoreographyOptions['control']})}><option value="cinematic">Cinematográfica</option><option value="fixed">Fixa no enquadramento atual</option><option value="free">Livre — arrastar e aproximar</option></select></label>
        <button onClick={()=>{setChoreography(c=>({...c,control:'cinematic'}));setCameraRestore(v=>v+1);}}>Restaurar câmera cinematográfica</button>
      </div><p>Fixa preserva o enquadramento atual. Livre habilita a exploração. Restaurar reaplica a trajetória no instante atual.</p></details>}
      {(mode==='cinematic'||mode==='environment'||directed)&&<details className={styles.inspector} open={!directed}><summary>Iluminação e renderização</summary><div className={styles.genesisOptions}>
        {(!art||perf)&&<label>Preset <select value={cinematic.preset} onChange={e=>setCinematic({...cinematic,preset:e.target.value as CinematicPreset})}>{Object.entries(cinematicPresets).map(([id,p])=><option key={id} value={id}>{p.label}</option>)}</select></label>}
        <label>Tone mapping <select value={cinematic.tone} onChange={e=>setCinematic({...cinematic,tone:e.target.value as typeof cinematic.tone})}><option value="agx">AgX</option><option value="aces">ACES Filmic</option><option value="original">Original</option></select></label>
        {([['environment','Intensidade ambiental',0,3,.05],['rotation','Rotação ambiental',0,360,1],['sun','Intensidade solar',0,2,.05],['exposure','Exposição',.5,2,.05]] as const).map(([id,label,min,max,step])=><label key={id}>{label}<input type="range" min={min} max={max} step={step} value={cinematic[id]} onChange={e=>setCinematic({...cinematic,[id]:Number(e.target.value)})}/></label>)}
        {([['interior','Iluminação interna'],['shadows','Sombras'],['ground','Plano de apoio'],['refined','Materiais refinados']] as const).filter(([id])=>art?id!=='ground'&&id!=='refined':id!=='ground'||mode!=='environment'&&!directed).map(([id,label])=><label key={id}><input type="checkbox" checked={cinematic[id]} onChange={e=>setCinematic({...cinematic,[id]:e.target.checked})}/>{label}</label>)}
        <label title="AO avaliado e descartado por acrescentar ruído sem ganho visual suficiente."><input type="checkbox" disabled checked={false} readOnly/>Pós-processamento (dispensado nesta etapa)</label>
      </div></details>}
      {(mode==='environment'||mode==='choreography')&&<details className={styles.inspector} open><summary>Terreno e paisagismo</summary><div className={styles.genesisOptions}>
        <label>Ambientação <select value={environment.preset} onChange={e=>setEnvironment({...environment,preset:e.target.value as EnvironmentOptions['preset']})}>{Object.entries(environmentPresets).map(([id,p])=><option key={id} value={id}>{p.label}</option>)}</select></label>
        {([['terrain','Terreno'],['lawn','Gramado'],['ornamental','Vegetação ornamental'],['minerals','Elementos minerais'],['trees','Árvores periféricas (Cinematic)']] as const).map(([id,label])=><label key={id}><input type="checkbox" checked={environment[id]} onChange={e=>setEnvironment({...environment,[id]:e.target.checked})}/>{label}</label>)}
        <label>Densidade vegetal <input type="range" min=".25" max="1" step=".05" value={environment.density} onChange={e=>setEnvironment({...environment,density:Number(e.target.value)})}/><output>{Math.round(environment.density*100)}%</output></label>
      </div></details>}
      {mode==='materialization'&&<div className={styles.genesisOptions}>
        <label>Acabamentos <select value={matter.experimental?'experimental':'original'} onChange={e=>setMatter({...matter,experimental:e.target.value==='experimental'})}><option value="experimental">Experimentais</option><option value="original">Originais</option></select></label>
        <label>Fronteira <select value={matter.boundary} onChange={e=>setMatter({...matter,boundary:Number(e.target.value)})}><option value="0">Precisa</option><option value="1">Suave</option><option value="2">Microvariação</option></select></label>
        <label>Suavidade <input type="range" min=".003" max=".2" step=".001" value={matter.softness} onChange={e=>setMatter({...matter,softness:Number(e.target.value)})}/></label>
        <label><input type="checkbox" checked={matter.mask} onChange={e=>setMatter({...matter,mask:e.target.checked})}/>Isolar máscara</label>
        <label><input type="checkbox" checked={matter.construction} onChange={e=>setMatter({...matter,construction:e.target.checked})}/>Construção progressiva</label>
        <label><input type="checkbox" checked={matter.materials} onChange={e=>setMatter({...matter,materials:e.target.checked})}/>Materialização progressiva</label>
      </div>}
      <div className={styles.genesisOptions}>
        <label>Velocidade <select value={genesisSpeed} onChange={event=>setGenesisSpeed(Number(event.target.value))}>{[.25,.5,1,1.5,2].map(speed=><option key={speed} value={speed}>{speed}×</option>)}</select></label>
        {mode==='genesis'&&<label>Representação <select value={genesisRepresentation} onChange={event=>setGenesisRepresentation(event.target.value as GenesisRepresentation)}><option value="cinematic">Cinematográfica</option><option value="technical">Técnica completa</option></select></label>}
        {([['primary','Primárias'],['secondary','Secundárias'],['detail','Detalhes']] as [GenesisCategory,string][]).map(([category,label])=><label key={category}><input type="checkbox" checked={genesisVisibility[category]} onChange={event=>setGenesisVisibility(current=>({...current,[category]:event.target.checked}))}/>{label}</label>)}
      </div>
    </fieldset>}
    {import.meta.env.DEV && !art && <fieldset className={styles.inspector}><legend>Inspeção das etapas</legend>
      <div className={styles.stageGrid}>{constructionStages.map(([id,label])=><label key={id}><input type="checkbox" checked={!hiddenStages.includes(id)} onChange={()=>setHiddenStages(current=>current.includes(id)?current.filter(x=>x!==id):[...current,id])}/>{label}</label>)}</div>
      <label>Componente isolado <select value={isolated} onChange={e=>setIsolated(e.target.value)}><option value="">Todos</option>{components.map(a=><optgroup key={a.id} label={a.id}><option value={a.id}>Conjunto: {a.id}</option>{a.parts.map(p=><option key={p.id} value={`${a.id}/${p.id}`}>{p.id}</option>)}</optgroup>)}</select></label>
    </fieldset>}
    <div className={`${styles.toolbar} ${styles.views}`} role="group" aria-label="Vistas da residência">
      {(Object.entries(residenceViews) as [ResidenceView, typeof residenceViews.front][]).map(([key, value]) =>
        <button key={key} disabled={!active} aria-pressed={preset === key} onClick={() => selectView(key)}>{value.label}</button>)}
    </div>
    <p id="scene-help">{directed?'Use Direção de câmera para alternar entre cinematográfica, fixa e livre. No modo Livre, arraste para orbitar e use a roda do mouse ou dois dedos para aproximar.':'Arraste para orbitar; use a roda do mouse ou dois dedos para aproximar. A câmera pode ser restaurada pelo botão acima.'}</p>
    {(failure||unavailable)&&<p role="alert">{failure||'WebGL indisponível.'} <button onClick={recover}>Tentar novamente</button></p>}
    <div ref={stage} style={{position:presentation?undefined:"relative"}} className={`${styles.stage} ${directed?styles.choreographyStage:''} ${presentation?styles.presentation:''}`} aria-describedby="scene-help">
      {presentation&&<button className={styles.exitPresentation} onClick={()=>setPresentation(false)}>Voltar ao painel (Esc)</button>}
      {presentation&&perf&&!blocked&&available&&<button className={perfStyles.playback} aria-label={playing?'Pausar em tela cheia':'Reproduzir em tela cheia'} onClick={playing?()=>setPlaying(false):begin}>{playing?'Pausar':'Reproduzir'}</button>}
      {active&&!still&&!unavailable ? <SceneBoundary key={generation} onFailure={onFailure}><Suspense fallback={<p role="status">Carregando cena…</p>}>
        <Scene onReady={onReady} suspended={!!failure}
          diagnostics={perf?{dpr,changeDpr,loaded:ready,prepared:onPrepared,fail:onFailure,quality:displayQuality==='static'?'ultra':displayQuality,optimized,playing:playing&&visible,adaptive:adaptive&&optimized,measuring,report:setStats}:undefined}
          mode={perf&&!optimized?'art':mode} view={view} preset={preset} hiddenStages={hiddenStages} isolated={isolated} onFailure={onFailure}
          direction={direction} choreography={choreography} cameraRestore={cameraRestore} environment={environment} cinematic={cinematic} matter={matter} formationFinish={formationFinish} lineIntensity={lineIntensity} genesisRepresentation={genesisRepresentation} genesisVisibility={genesisVisibility} onGenesisController={onGenesisController} onGenesisTime={onGenesisTime}/>
      </Suspense></SceneBoundary> : unavailable||still||failure?<StaticResidence/>:<div className={styles.placeholder}>
        <p role="status">Abra a cena para inspecionar os dois pavimentos, balanços e superfícies envidraçadas.</p>
        <p>Interpretação conceitual da fachada. Fundos e interiores não foram documentados nas referências.</p>
      </div>}
      {failure&&active&&!still&&<div className={perfStyles.overlay}><StaticResidence/><button className={perfStyles.playback} onClick={recover}>Tentar novamente</button></div>}
    </div>
  </section>;
}
