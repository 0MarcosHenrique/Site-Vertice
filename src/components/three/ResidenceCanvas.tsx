import { useEffect, useRef, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import ResidenceModel, { type VisualMode } from './ResidenceModel';
import { residenceConfig } from '@/lib/three/residence';
import { fitResidenceView } from '@/lib/three/residence-camera';
import type { ResidenceView } from '@/lib/three/residence-views';
import ResidenceEnvironment from './ResidenceEnvironment';
import ResidenceSetting from './ResidenceSetting';
import {residenceLighting as lighting,presentationCamera} from '@/lib/three/residence-presentation';
import ContextLifecycle from './ResidenceContext';
import {Group,PCFShadowMap} from 'three';
import type {StageId} from '@/lib/three/residence-stages';
import ResidenceGenesis, {type GenesisController} from './ResidenceGenesis';
import {defaultMaterializationOptions,type MaterializationOptions} from '@/lib/three/residence-materialization';
import ResidenceCinematic from './ResidenceCinematic';
import ResidenceArchitecturalEnvironment from './ResidenceArchitecturalEnvironment';
import ResidenceCameraChoreography from './ResidenceCameraChoreography';
import {defaultChoreographyOptions,type ChoreographyOptions} from '@/lib/three/residence-choreography';
import {defaultEnvironmentOptions,type EnvironmentOptions} from '@/lib/three/residence-environment';
import {defaultCinematicOptions,type CinematicOptions} from '@/lib/three/residence-cinematic';
import {genesisVisual,type GenesisRepresentation,type GenesisVisibility} from '@/lib/three/residence-genesis';
import ResidenceArtDirection from './ResidenceArtDirection';
import type {Direction} from '@/lib/three/residence-art-presets';
import ResidencePerformance,{type PerformanceOptions} from './ResidencePerformance';
import {profiles} from '@/lib/three/residence-quality';
const noHiddenStages:StageId[]=[];

function CameraFit({ preset }: { preset: ResidenceView }) {
  const { camera, size, invalidate } = useThree();
  useEffect(() => {
    const fit = fitResidenceView(preset, size.width / size.height);
    camera.position.set(...fit.position);
    camera.lookAt(...fit.target);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, preset, invalidate]);
  return null;
}

export default function ResidenceCanvas({ diagnostics, suspended, onReady, mode, view, preset, hiddenStages, isolated, onFailure, genesisRepresentation, genesisVisibility, onGenesisController, onGenesisTime,formationFinish=false,lineIntensity=1,matter,cinematic=defaultCinematicOptions,environment=defaultEnvironmentOptions,choreography=defaultChoreographyOptions,direction="noir",cameraRestore=0 }: {
  diagnostics?:PerformanceOptions; suspended?:boolean; onReady?:()=>void;
  direction?:Direction;
  choreography?:ChoreographyOptions;cameraRestore?:number;
  environment?:EnvironmentOptions;
  cinematic?:CinematicOptions;
  matter?:MaterializationOptions;
  formationFinish?:boolean;lineIntensity?:number;
  mode: VisualMode; view: number; preset: ResidenceView; hiddenStages:StageId[]; isolated:string; onFailure: (reason:string) => void;
  genesisRepresentation:GenesisRepresentation; genesisVisibility:GenesisVisibility;
  onGenesisController:(controller:GenesisController|null)=>void; onGenesisTime:(time:number,group?:string)=>void;
}) {
  const modelRef=useRef<Group>(null);
  const sceneClock=useRef(0);
  const art=mode==='art'||mode==='performance';
  const quality=diagnostics?.quality??'ultra';
  const planting=useMemo(()=>({...environment,density:environment.density*profiles[quality].density}),[environment,quality]);
  const revision=useMemo(()=>({planting,direction,shadows:cinematic.shadows}),[planting,direction,cinematic.shadows]);
  const cinematicMatter=useMemo(()=>({...defaultMaterializationOptions,experimental:art||cinematic.refined,cinematic:true}),[cinematic.refined,art]);
  const environmentLighting=useMemo(()=>({...cinematic,ground:false}),[cinematic]);
  const directed=art||mode==='choreography';
  const landscaped=directed||mode==='environment';
  const cinematicMode=mode==='cinematic'||landscaped;
  const animated=mode==='genesis'||mode==='formation'||mode==='materialization'||cinematicMode;
  return <div style={{ height: '100%' }}>
    <Canvas role="img" aria-label={`Residência tridimensional em modo ${art?'Architectural Genesis — Final Art Direction':mode === 'solid' ? 'sólido' : mode==='choreography'?'Architectural Genesis — Camera Choreography':mode==='environment'?'Architectural Genesis — Environment':mode==='genesis'?'Architectural Genesis':'wireframe'}`}
      shadows frameloop={suspended?'never':'demand'} dpr={diagnostics?.dpr??[1, 1.5]} camera={{ ...residenceConfig.camera, near: 0.1, far: 220 }}
      onCreated={({gl}) => { gl.transmissionResolutionScale=.5; gl.shadowMap.type=PCFShadowMap; }}
      gl={{ antialias: true, powerPreference: 'low-power' }} fallback={<p>WebGL indisponível neste dispositivo.</p>}>
      <ContextLifecycle onFailure={onFailure} onReady={onReady}/>
      <ResidenceEnvironment />
      <color attach="background" args={[animated ? genesisVisual.background : mode === 'wireframe' ? '#141716' : lighting.sky]} />
      {mode!=='wireframe'&&!animated && <fog attach="fog" args={[lighting.sky,45,120]}/>}
      <group visible={!cinematicMode}><hemisphereLight args={[lighting.sky,lighting.ground,lighting.hemisphereIntensity]}/>
      <directionalLight castShadow {...lighting.sun}
        shadow-mapSize={[lighting.shadowSize,lighting.shadowSize]} shadow-camera-left={-19} shadow-camera-right={19}
        shadow-camera-top={17} shadow-camera-bottom={-17} shadow-camera-far={65}
        shadow-normalBias={.025} shadow-bias={-.0001}/></group>
      <ResidenceModel ref={modelRef} mode={mode} hiddenStages={animated?noHiddenStages:hiddenStages} isolated={animated?'':isolated}/>
      {import.meta.env.DEV&&animated&&<ResidenceGenesis key={mode} sceneClock={sceneClock} materialization={mode==='materialization'||cinematicMode} matter={cinematicMode?cinematicMatter:matter} formation={mode==='formation'} finish={formationFinish} intensity={lineIntensity} modelRef={modelRef} representation={genesisRepresentation} visibility={genesisVisibility} onController={onGenesisController} onTime={onGenesisTime}/>}
      {import.meta.env.DEV&&cinematicMode&&<ResidenceCinematic key={art?mode+'-light':'light'} clock={sceneClock} options={landscaped?environmentLighting:cinematic}/>}
      {import.meta.env.DEV&&landscaped&&<ResidenceArchitecturalEnvironment key={art?mode+'-land':'land'} clock={sceneClock} options={planting}/>}
      {mode!=='performance'&&<ResidenceSetting visible={mode!=='wireframe'&&!animated} hiddenStages={hiddenStages} isolated={isolated}/>}
      {import.meta.env.DEV&&art&&<ResidenceArtDirection key={mode+'-art'} clock={sceneClock} direction={direction} light={cinematic}/>}
      {import.meta.env.DEV&&diagnostics&&<ResidencePerformance key={mode+'-stats'} clock={sceneClock} settings={diagnostics} revision={revision}/>}
      {import.meta.env.DEV&&directed?<ResidenceCameraChoreography key={art?"art-camera":"camera"} clock={sceneClock} options={choreography} view={view} preset={preset} restore={cameraRestore}/>:<group key={view}>
        <CameraFit preset={preset} />
        <OrbitControls makeDefault target={preset==='presentation' ? presentationCamera.target : preset === 'front' ? residenceConfig.camera.target : [0, 3.5, 2.8]} enableDamping={false}
          enablePan={false} minDistance={14} maxDistance={180} maxPolarAngle={Math.PI / 2 + .1}
          minPolarAngle={0.35} />
      </group>}
    </Canvas>
  </div>;
}
