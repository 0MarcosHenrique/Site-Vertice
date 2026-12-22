import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Box3, Mesh, PCFShadowMap, Spherical, Vector3, type PerspectiveCamera } from 'three';
import PublicResidencePresentation from './PublicResidencePresentation';
import ResidenceContext from './ResidenceContext';
import { fitPublicResidence, publicLens } from '@/lib/three/public-residence-presentation';
import { profiles, resolution, type Quality } from '@/lib/three/residence-quality';
import { selectQuality } from '@/lib/hero-config';

export interface ViewCommand { action: 'reset' | 'in' | 'out' | 'left' | 'right' | 'up' | 'down'; revision: number; }

function Navigation({ command, quality }: { command: ViewCommand; quality: Quality }) {
  const { camera, scene, gl, size, invalidate, setDpr } = useThree();
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  useEffect(() => {
    const fit = fitPublicResidence(size.width / size.height);
    (camera as PerspectiveCamera).fov = publicLens;
    camera.updateProjectionMatrix();
    camera.position.set(...fit.position);
    controls.current?.target.set(...fit.target);
    controls.current?.update();
    setDpr(resolution(quality, devicePixelRatio));
    invalidate();
  }, [camera, size.width, size.height, invalidate, setDpr, quality]);
  useEffect(() => {
    const orbit = controls.current;
    if (!orbit) return;
    if (command.action === 'reset') {
      const fit = fitPublicResidence(size.width / size.height);
      camera.position.set(...fit.position);
      orbit.target.set(...fit.target);
      (camera as PerspectiveCamera).fov = publicLens;
      camera.updateProjectionMatrix();
    } else {
      const offset = new Vector3().subVectors(camera.position, orbit.target);
      if (command.action === 'in' || command.action === 'out') {
        const distance = Math.max(14, Math.min(100, offset.length() * (command.action === 'in' ? .84 : 1.19)));
        offset.setLength(distance);
      } else {
        const spherical = new Spherical().setFromVector3(offset);
        spherical.theta += command.action === 'left' ? -.12 : command.action === 'right' ? .12 : 0;
        spherical.phi = Math.max(orbit.minPolarAngle, Math.min(orbit.maxPolarAngle,
          spherical.phi + (command.action === 'up' ? -.1 : command.action === 'down' ? .1 : 0)));
        offset.setFromSpherical(spherical);
      }
      camera.position.copy(orbit.target).add(offset);
    }
    orbit.update();
    invalidate();
  }, [command, camera, size.width, size.height, invalidate]);
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const api = {
      state: () => ({ position: camera.position.toArray(), target: controls.current?.target.toArray(),
        fov: (camera as PerspectiveCamera).fov, quality, memory: { ...gl.info.memory },
        render: { ...gl.info.render }, programs: gl.info.programs?.length }),
      pose: (position: number[], target: number[], fov = publicLens) => {
        camera.position.fromArray(position); controls.current?.target.fromArray(target);
        (camera as PerspectiveCamera).fov = fov; camera.updateProjectionMatrix();
        controls.current?.update(); invalidate();
      },
      bounds: () => {
        const points: number[][] = [];
        scene.getObjectByName('residence')?.traverse(object => {
          if (!(object instanceof Mesh)) return;
          let current = object.parent;
          while (current) {
            if (current.name === 'garden-path' || current.name === 'path-edge-stones') return;
            current = current.parent;
          }
          const box = new Box3().setFromObject(object);
          for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
            points.push(new Vector3(x, y, z).project(camera).toArray());
          }
        });
        return points;
      },
    };
    Object.assign(window, { __verticePublicStudyQA: api });
    return () => { Reflect.deleteProperty(window, '__verticePublicStudyQA'); };
  }, [camera, scene, gl, quality, invalidate]);
  return <OrbitControls ref={controls} makeDefault enableDamping={false} enablePan={false}
    minDistance={14} maxDistance={100} minPolarAngle={.25} maxPolarAngle={Math.PI / 2 - .025} />;
}

export default function PublicResidenceCanvas({ command, suspended, ready, failure }: {
  command: ViewCommand; suspended: boolean; ready: () => void; failure: (reason: string) => void;
}) {
  const [quality] = useState(() => selectQuality(navigator.hardwareConcurrency || 4,
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4,
    innerWidth * innerHeight * devicePixelRatio ** 2, matchMedia('(max-width: 700px)').matches));
  return <Canvas shadows frameloop={suspended ? 'never' : 'demand'} dpr={1}
    camera={{ fov: publicLens, near: .1, far: 240 }}
    gl={{antialias: true, powerPreference: 'low-power'}}
    onCreated={({gl}) => {gl.shadowMap.type = PCFShadowMap; gl.transmissionResolutionScale = profiles[quality].transmission;}}>
    <ResidenceContext onFailure={failure} onReady={ready} />
    <color attach="background" args={['#111310']} />
    <fog attach="fog" args={['#111310', 60, 180]} />
    <PublicResidencePresentation quality={quality} />
    <Navigation command={command} quality={quality} />
  </Canvas>;
}
