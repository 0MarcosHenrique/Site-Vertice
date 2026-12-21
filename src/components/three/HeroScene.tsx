import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PCFShadowMap, type Group, type PerspectiveCamera } from 'three';
import { heroConfig as config } from '@/lib/hero-config';
import { createCameraChoreography } from '@/lib/three/residence-choreography';
import { artLight, gardenOptions } from '@/lib/three/residence-art-presets';
import { defaultMaterializationOptions, materializationDuration } from '@/lib/three/residence-materialization';
import { profiles, resolution, type Quality } from '@/lib/three/residence-quality';
import { genesisVisual } from '@/lib/three/residence-genesis';
import ResidenceModel from './ResidenceModel';
import ResidenceGenesis, { type GenesisController } from './ResidenceGenesis';
import ResidenceCinematic from './ResidenceCinematic';
import ResidenceArchitecturalEnvironment from './ResidenceArchitecturalEnvironment';
import ResidenceArtDirection from './ResidenceArtDirection';
import { refinePlanting } from '@/lib/three/landscape-refinement';
import ResidenceContext from './ResidenceContext';
import useRenderBudget, { type RenderSettings } from './ResidenceRenderBudget';

const light = { ...artLight(config.direction), ...config.light, ground: false };
const garden = gardenOptions(config.garden);
const matter = { ...defaultMaterializationOptions, cinematic: true, experimental: true };
const layers = { primary: true, secondary: true, detail: true };
const stages: [] = [];

function HeroPlanting() {
  const { scene, invalidate } = useThree();
  useEffect(() => {
    const environment = scene.getObjectByName('architectural-environment') as Group;
    const dispose = refinePlanting(environment);
    invalidate();
    return dispose;
  }, [scene, invalidate]);
  return null;
}

interface Playback {
  ready: () => void;
  failure: (reason: string) => void;
  controller: (value: GenesisController | null) => void;
  progress: (seconds: number, end: number) => void;
}

// No OrbitControls or continuous render loop in the public canvas.
function Projection({ clock, settings }: { clock: RefObject<number>; settings: RenderSettings }) {
  const sampler = useMemo(createCameraChoreography, []);
  const { camera: base, size, invalidate } = useThree();
  const camera = base as PerspectiveCamera;
  const aspect = size.width / size.height;
  const portrait = aspect < 1;
  const lensAspect = portrait ? Math.min(1, aspect * config.portraitLens) : aspect;
  useLayoutEffect(() => {
    const frame = portrait ? config.framing.portrait : config.framing.landscape;
    // Use the sampler's safe envelope for the facade. A shorter lens distance
    // in portrait keeps the entrance in the foreground without cropping the wings.
    const state = sampler.sample(clock.current, lensAspect, config.camera);
    camera.fov = state.fov;
    camera.zoom = frame.zoom * aspect / lensAspect;
    camera.setViewOffset(size.width, size.height, 0, -size.height * frame.shift, size.width, size.height);
    invalidate();
  }, [camera, size.width, size.height, sampler, invalidate, clock, aspect, portrait, lensAspect]);
  useFrame(() => {
    const pose = sampler.sample(clock.current, lensAspect, config.camera, config.camera.control === 'fixed');
    camera.position.copy(pose.position);
    if (portrait) {
      camera.position.y += config.portraitLift * (1 - aspect);
      camera.lookAt(pose.target);
    } else camera.quaternion.copy(pose.quaternion);
    camera.updateMatrixWorld();
  }, -.5);
  useRenderBudget({ settings, clock, revision: light });
  return null;
}

function HeroScene({ quality, events, active, playing }: {
  quality: Quality; events: Playback; active: boolean; playing: boolean;
}) {
  const model = useRef<Group>(null);
  const clock = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const loadedAssets = useCallback(() => setLoaded(true), []);
  const [dpr, changeDpr] = useState(() => resolution(quality, devicePixelRatio));
  const planting = useMemo(() => ({
    ...garden, lawn: garden.lawn && config.direction === 'realism',
    density: garden.density * profiles[quality].density,
  }), [quality]);
  const onTime = useCallback((seconds: number) => events.progress(seconds, materializationDuration), [events]);
  const controller = useCallback((value: GenesisController | null) => {
    value?.speed(materializationDuration / config.duration);
    events.controller(value);
  }, [events]);

  return <Canvas shadows frameloop={active ? 'demand' : 'never'} dpr={dpr}
    camera={{ near: .1, far: 220 }} gl={{ antialias: true, powerPreference: 'low-power' }}
    onCreated={({ gl }) => { gl.shadowMap.type = PCFShadowMap; }}>
    <ResidenceContext onFailure={events.failure} onReady={loadedAssets} />
    <color attach="background" args={[genesisVisual.background]} />
    <ResidenceModel ref={model} mode="performance" hiddenStages={stages} />
    <ResidenceGenesis modelRef={model} sceneClock={clock} representation="cinematic"
      materialization matter={matter} visibility={layers} onController={controller} onTime={onTime} />
    <ResidenceCinematic clock={clock} options={light} />
    <ResidenceArchitecturalEnvironment clock={clock} options={planting} />
    <ResidenceArtDirection clock={clock} direction={config.direction} light={light} />
    <HeroPlanting />
    <Projection clock={clock} settings={{
      quality, loaded, dpr, changeDpr, playing, optimized: true, adaptive: true,
      prepared: events.ready, fail: events.failure,
    }} />
  </Canvas>;
}

export function mountHero(host: HTMLElement, quality: Quality, events: Playback) {
  const root = createRoot(host, { onUncaughtError: error => events.failure(String(error)) });
  return {
    render(active: boolean, playing: boolean) {
      root.render(<HeroScene {...{ quality, events, active, playing }} />);
    },
    dispose: () => root.unmount(),
  };
}
