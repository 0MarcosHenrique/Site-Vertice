import { useEffect, useRef, type ComponentRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { PCFShadowMap, Vector3 } from 'three';
import ResidenceModel from './ResidenceModel';
import ResidenceSetting from './ResidenceSetting';
import ResidenceEnvironment from './ResidenceEnvironment';
import ResidenceContext from './ResidenceContext';
import { residenceConfig } from '@/lib/three/residence';
import { fitResidenceView } from '@/lib/three/residence-camera';
import { residenceLighting as light } from '@/lib/three/residence-presentation';

export interface ViewCommand { action: 'reset' | 'in' | 'out'; revision: number; }

function Navigation({ command }: { command: ViewCommand }) {
  const { camera, size, invalidate, setDpr } = useThree();
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  useEffect(() => {
    const fit = fitResidenceView('right', size.width / size.height);
    camera.position.set(...fit.position);
    controls.current?.target.set(...fit.target);
    controls.current?.update();
    setDpr(Math.min(devicePixelRatio, size.width < 700 ? 1.25 : 1.5));
    invalidate();
  }, [camera, size.width, size.height, invalidate, setDpr]);
  useEffect(() => {
    const orbit = controls.current;
    if (!orbit) return;
    if (command.action === 'reset') {
      const fit = fitResidenceView('right', size.width / size.height);
      camera.position.set(...fit.position);
      orbit.target.set(...fit.target);
    } else {
      const offset = new Vector3().subVectors(camera.position, orbit.target);
      const distance = Math.max(14, Math.min(180, offset.length() * (command.action === 'in' ? .84 : 1.19)));
      camera.position.copy(orbit.target).add(offset.setLength(distance));
    }
    orbit.update();
    invalidate();
  }, [command, camera, size.width, size.height, invalidate]);
  return <OrbitControls ref={controls} makeDefault enableDamping={false} enablePan={false}
    minDistance={14} maxDistance={180} minPolarAngle={.35} maxPolarAngle={Math.PI / 2 + .1} />;
}

export default function PublicResidenceCanvas({ command, suspended, ready, failure }: {
  command: ViewCommand; suspended: boolean; ready: () => void; failure: (reason: string) => void;
}) {
  return <Canvas shadows frameloop={suspended ? 'never' : 'demand'} dpr={1}
    camera={{ ...residenceConfig.camera, near: .1, far: 240 }}
    gl={{antialias: true, powerPreference: 'low-power'}}
    onCreated={({gl}) => {gl.shadowMap.type = PCFShadowMap; gl.transmissionResolutionScale = .5;}}>
    <ResidenceContext onFailure={failure} onReady={ready} />
    <color attach="background" args={['#111310']} />
    <fog attach="fog" args={['#111310', 60, 180]} />
    <ResidenceEnvironment />
    <hemisphereLight args={[light.sky, light.ground, light.hemisphereIntensity]} />
    <directionalLight castShadow {...light.sun} shadow-mapSize={[light.shadowSize, light.shadowSize]}
      shadow-camera-left={-19} shadow-camera-right={19} shadow-camera-top={17}
      shadow-camera-bottom={-17} shadow-camera-far={65} shadow-normalBias={.025} shadow-bias={-.0001} />
    <ResidenceModel mode="solid" />
    <ResidenceSetting visible hiddenStages={[]} isolated="" />
    <Navigation command={command} />
  </Canvas>;
}
