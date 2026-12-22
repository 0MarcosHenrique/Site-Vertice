import {
  DirectionalLight, Euler, HemisphereLight, LineSegments, Mesh,
  MeshStandardMaterial, Vector3, type Group,
} from 'three';
import { createResidenceAssemblies, type Vec3 } from './residence-architecture';
import { artLight, gardenOptions } from './residence-art-presets';
import type { artUniforms } from './residence-art';

// Public exploration has its own curation. Hero presets and logical time stay intact.
export const publicLight = { ...artLight('noir'), environment: .86, sun: .96, exposure: 1.03 };
export const publicGarden = { ...gardenOptions('low'), lawn: false, density: .65 };
export const publicLens = 30;

const corners: Vector3[] = [];
for (const assembly of createResidenceAssemblies()) for (const part of assembly.parts) {
  // Frame the house and entrance rather than the distant end of the access path.
  if (assembly.id === 'garden-path' || assembly.id === 'path-edge-stones') continue;
  const rotation = new Euler(...(part.rotation ?? [0, 0, 0]));
  const center = new Vector3(...assembly.pivot).add(new Vector3(...part.position));
  for (const x of [-.5, .5]) for (const y of [-.5, .5]) for (const z of [-.5, .5]) {
    corners.push(new Vector3(x * part.size[0], y * part.size[1], z * part.size[2]).applyEuler(rotation).add(center));
  }
}
corners.push(new Vector3(-.3, 0, 8.5), new Vector3(5.8, 0, 8.5));

export function fitPublicResidence(aspect: number) {
  const target = new Vector3(0, 3.25, 1.5);
  const direction = new Vector3(.62, .22, 1).normalize();
  const right = new Vector3(0, 1, 0).cross(direction).normalize();
  const up = direction.clone().cross(right).normalize();
  const vertical = Math.tan(publicLens * Math.PI / 360);
  let distance = 0;
  for (const point of corners) {
    const relative = point.clone().sub(target);
    distance = Math.max(distance, relative.dot(direction) + Math.max(
      Math.abs(relative.dot(right)) / (vertical * aspect), Math.abs(relative.dot(up)) / vertical));
  }
  return { position: direction.multiplyScalar(distance * 1.07).add(target).toArray() as Vec3, target: target.toArray() as Vec3 };
}

/** Static counterpart of the Hero's finishes, with no construction timeline or masks. */
export function preparePublicSurfaces(root: Group) {
  const records: { mesh: Mesh; original: MeshStandardMaterial; finish: MeshStandardMaterial }[] = [];
  const lines: { line: LineSegments; parent: Group }[] = [];
  root.traverse(object => {
    if (object instanceof LineSegments) lines.push({ line: object, parent: object.parent as Group });
    if (!(object instanceof Mesh) || !(object.material instanceof MeshStandardMaterial)) return;
    const original = object.material;
    const finish = original.clone();
    finish.onBeforeCompile = (shader, renderer) => {
      original.onBeforeCompile(shader, renderer);
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vec3 formationPosition=transformed;
        #ifdef USE_INSTANCING
          formationPosition=(instanceMatrix*vec4(transformed,1.)).xyz;
        #endif`);
      shader.fragmentShader = shader.fragmentShader.replace('#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\nfloat matterMask=1.;');
    };
    finish.customProgramCacheKey = () => original.customProgramCacheKey() + '-public-static';
    if (finish.name.includes('concrete')) { finish.color.multiplyScalar(.82); finish.roughness = .9; finish.bumpScale = .004; }
    if (finish.name.includes('wood')) { finish.color.multiplyScalar(.94); finish.roughness = .64; finish.bumpScale = .004; }
    object.material = finish;
    records.push({ mesh: object, original, finish });
  });
  // Public study has no technical drawing pass. Keep the owned lines for disposal.
  for (const { line } of lines) line.removeFromParent();
  return () => {
    for (const { mesh, original, finish } of records) { mesh.material = original; finish.dispose(); }
    for (const { line, parent } of lines) parent.add(line);
  };
}

// ArtDirection owns material styling; keep this adapter's public-only overrides explicit.
export function balancePublicLight(rig: Group, uniforms: ReturnType<typeof artUniforms>) {
  for (const light of rig.children) {
    if (light instanceof HemisphereLight) { light.intensity = .72; light.color.set('#d3d6d4'); light.groundColor.set('#605849'); }
    if (light instanceof DirectionalLight) light.shadow.radius = 3;
  }
  uniforms.artMineral.value = .72;
  uniforms.artWood.value = 1.02;
}
