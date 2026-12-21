import { Euler, Vector3 } from 'three';
import { createResidenceAssemblies, residenceConfig, type Vec3 } from './residence-architecture.ts';
import { residenceViews, type ResidenceView } from './residence-views.ts';
import {presentationCamera} from './residence-presentation.ts';

/** Fit perspective-projected corners, including path depth in inspection views. */
export function fitResidenceView(preset: ResidenceView, aspect: number) {
  if(preset==='presentation'){
    const target=new Vector3(...presentationCamera.target);
    const offset=new Vector3(...presentationCamera.position).sub(target).multiplyScalar(Math.max(1,(16/9)/aspect));
    return {position:offset.add(target).toArray() as Vec3,target:presentationCamera.target};
  }
  const direction = new Vector3(...residenceViews[preset].direction).normalize();
  const target = new Vector3(...(preset === 'front' ? residenceConfig.camera.target : [0, 3.5, 2.8] as Vec3));
  const right = new Vector3(0, 1, 0).cross(direction).normalize();
  const up = direction.clone().cross(right).normalize();
  const tanV = Math.tan(residenceConfig.camera.fov * Math.PI / 360), tanH = tanV * aspect;
  let distance = 0;
  // Front intentionally crops the distant end of the path, matching the supplied photo.
  for (const assembly of createResidenceAssemblies()) for (const part of assembly.parts) {
    if (preset === 'front' && assembly.pivot[2] + part.position[2] > 6) continue;
    const rotation = new Euler(...(part.rotation ?? [0, 0, 0]));
    const center = new Vector3(...assembly.pivot).add(new Vector3(...part.position)).sub(target);
    for (const x of [-.5, .5]) for (const y of [-.5, .5]) for (const z of [-.5, .5]) {
      const corner = new Vector3(x * part.size[0], y * part.size[1], z * part.size[2]).applyEuler(rotation).add(center);
      distance = Math.max(distance, Math.abs(corner.dot(right)) / tanH + corner.dot(direction), Math.abs(corner.dot(up)) / tanV + corner.dot(direction));
    }
  }
  return { position: direction.multiplyScalar(distance * 1.075).add(target).toArray() as Vec3, target: target.toArray() as Vec3 };
}
