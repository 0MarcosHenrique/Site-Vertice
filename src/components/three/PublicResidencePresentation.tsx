import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { DirectionalLight, Fog, Mesh, MeshPhysicalMaterial, PMREMGenerator } from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { createResidenceObject, disposeResidence } from '@/lib/three/residence-geometry';
import { createCinematicRig } from '@/lib/three/residence-cinematic';
import { createArchitecturalEnvironment } from '@/lib/three/residence-environment';
import { createArtDirection } from '@/lib/three/residence-art';
import { refinePlanting } from '@/lib/three/landscape-refinement';
import { balancePublicLight, preparePublicSurfaces, publicGarden, publicLight } from '@/lib/three/public-residence-presentation';
import { profiles, type Quality } from '@/lib/three/residence-quality';

/** One owner for the static scene and its resources; no GSAP or continuous animation. */
export default function PublicResidencePresentation({ quality }: { quality: Quality }) {
  const { scene, gl, camera, size, invalidate } = useThree();
  const landscape = useRef<ReturnType<typeof createArchitecturalEnvironment>>(null);
  useLayoutEffect(() => {
    let disposed = false;
    let reflection: ReturnType<PMREMGenerator['fromEquirectangular']> | undefined;
    const model = createResidenceObject(invalidate);
    model.name = 'residence';
    const restoreMaterials = preparePublicSurfaces(model);
    scene.add(model);
    const rig = createCinematicRig(scene, gl);
    const environment = createArchitecturalEnvironment();
    scene.add(environment.root);
    landscape.current = environment;
    const art = createArtDirection(scene);
    const restorePlanting = refinePlanting(environment.root);
    rig.update(13, publicLight, camera.position.length());
    art.update(13, 'noir', publicLight);
    balancePublicLight(rig.root, art.uniforms);
    model.traverse(object => {
      if (object instanceof Mesh && object.material instanceof MeshPhysicalMaterial) {
        object.material.roughness = .045;
        object.material.envMapIntensity = 1.15;
        object.material.transmission = .92;
      }
    });
    const sun = rig.root.children.find(child => child instanceof DirectionalLight);
    sun?.shadow.mapSize.setScalar(profiles[quality].shadow);
    const previousAutoUpdate = gl.shadowMap.autoUpdate;
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    // Keep the preview while the reflection is prepared. This avoids compiling
    // every house material twice (without and then with the environment map).
    const branches = [model, rig.root, environment.root, art.root];
    branches.forEach(branch => { branch.visible = false; });
    new HDRLoader().load('/environments/evening_museum_courtyard_1k.hdr', source => {
      if (disposed) { source.dispose(); return; }
      const generator = new PMREMGenerator(gl);
      reflection = generator.fromEquirectangular(source);
      scene.environment = reflection.texture;
      branches.forEach(branch => { branch.visible = true; });
      gl.shadowMap.needsUpdate = true;
      source.dispose(); generator.dispose(); invalidate();
    });
    invalidate();
    return () => {
      disposed = true;
      landscape.current = null;
      restorePlanting(); art.dispose(); environment.dispose(); rig.dispose();
      reflection?.dispose(); restoreMaterials(); model.removeFromParent(); disposeResidence(model);
      gl.shadowMap.autoUpdate = previousAutoUpdate;
    };
  }, [scene, gl, camera, quality, invalidate]);
  useLayoutEffect(() => {
    landscape.current?.update(13, { ...publicGarden, density: publicGarden.density * profiles[quality].density }, size.width < 600);
    invalidate();
  }, [size.width, quality, invalidate]);
  useFrame(() => {
    if (scene.fog instanceof Fog) {
      scene.fog.near = Math.max(38, camera.position.length() + 20);
      scene.fog.far = scene.fog.near + 90;
    }
  });
  return null;
}
