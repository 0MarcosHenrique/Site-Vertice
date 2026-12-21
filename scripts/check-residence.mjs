// Node 24 strips TypeScript; uses only the project's existing dependencies.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import {verifyInstitutional} from './verify-institutional.mjs';
import { Mesh, LineSegments, InstancedMesh, Raycaster, Vector3, PerspectiveCamera, Euler } from 'three';
import { createResidenceAssemblies, residenceConfig } from '../src/lib/three/residence-architecture.ts';
import { createPartGeometry, createResidenceObject, disposeResidence } from '../src/lib/three/residence-geometry.ts';
import { fitResidenceView } from '../src/lib/three/residence-camera.ts';
import { residenceViews } from '../src/lib/three/residence-views.ts';

const assemblies = createResidenceAssemblies();
assert.equal(new Set(assemblies.map(a => a.id)).size, assemblies.length);
let openings = 0, parts = 0;
for (const assembly of assemblies) {
  assert.equal(new Set(assembly.parts.map(p => p.id)).size, assembly.parts.length, assembly.id);
  for (const part of assembly.parts) {
    parts++;
    assert.ok([...part.size, ...part.position, ...assembly.pivot].every(Number.isFinite));
    assert.ok(part.size.every(v => v > 0), part.id);
    for (const opening of part.openings || []) {
      openings++;
      assert.ok(Math.abs(opening.x) + opening.width / 2 < part.size[0] / 2);
      assert.ok(Math.abs(opening.y) + opening.height / 2 < part.size[1] / 2);
      const geometry = createPartGeometry(part), mesh = new Mesh(geometry);
      // A ray must pass through the opening, but hit the surrounding wall.
      assert.equal(new Raycaster(new Vector3(opening.x, opening.y, 2), new Vector3(0, 0, -1)).intersectObject(mesh).length, 0);
      assert.ok(new Raycaster(new Vector3(part.size[0] / 2 - .025, 0, 2), new Vector3(0, 0, -1)).intersectObject(mesh).length > 0);
      geometry.dispose(); mesh.material.dispose();
    }
  }
}
const stair = assemblies.find(a => a.id === 'entry-stair');
const treads = assemblies.find(a => a.id === 'stair-treads');
for (let i = 0; i < stair.parts.length; i++) {
  const block = stair.parts[i], tread = treads.parts[i];
  const blockTop = stair.pivot[1] + block.position[1] + block.size[1] / 2;
  const treadBottom = treads.pivot[1] + tread.position[1] - tread.size[1] / 2;
  assert.ok(Math.abs(blockTop - treadBottom) < 1e-6, 'Tread must bear on its riser');
  assert.ok(Math.abs(treadBottom + tread.size[1] - (residenceConfig.levels.floor - .15 * i)) < 1e-6);
}
// Verify each view fits actual geometry on desktop and narrow portrait screens.
const aspects = [1518 / 715, 328 / 548, 688 / 650];
for (const preset of Object.keys(residenceViews)) for (const aspect of aspects) {
  const fit = fitResidenceView(preset, aspect);
  const camera = new PerspectiveCamera(residenceConfig.camera.fov, aspect, .1, 220);
  camera.position.set(...fit.position); camera.lookAt(...fit.target); camera.updateMatrixWorld();
  for (const assembly of assemblies) for (const part of assembly.parts) {
    if (preset === 'front' && assembly.pivot[2] + part.position[2] > 6) continue;
    for (const x of [-.5, .5]) for (const y of [-.5, .5]) for (const z of [-.5, .5]) {
      const point = new Vector3(x * part.size[0], y * part.size[1], z * part.size[2]).applyEuler(new Euler(...(part.rotation || [0, 0, 0])))
        .add(new Vector3(...part.position)).add(new Vector3(...assembly.pivot)).project(camera);
      assert.ok(Math.abs(point.x) <= 1 && Math.abs(point.y) <= 1 && Math.abs(point.z) <= 1, `Clipped ${preset}: ${assembly.id}/${part.id}`);
    }
  }
}
const root = createResidenceObject(), resources = new Set();
let triangles = 0, solidDrawables = 0, instanceBatches = 0;
root.traverse(object => {
  if (object instanceof Mesh || object instanceof LineSegments) {
    resources.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) resources.add(material);
  }
  if (object instanceof Mesh) {
    solidDrawables++;
    triangles += (object.geometry.index?.count || object.geometry.getAttribute('position').count) / 3 * (object instanceof InstancedMesh ? object.count : 1);
  }
  if (object instanceof InstancedMesh) { instanceBatches++; resources.add(object); }
});
assert.ok(triangles < 15000, 'Keep the conceptual geometry inexpensive');
assert.ok(solidDrawables < 250, 'Avoid a draw call for every slat');
const disposed = new Map();
resources.forEach(resource => resource.addEventListener('dispose', () => disposed.set(resource, (disposed.get(resource) || 0) + 1)));
disposeResidence(root);
assert.equal(root.children.length, 0);
assert.equal(disposed.size, resources.size);
assert.ok([...disposed.values()].every(count => count === 1), 'Dispose each owned resource once');
const preservation = await verifyInstitutional();
const report = { assemblies: assemblies.length, parts, openings, triangles, solidDrawables, instanceBatches, disposedResources: resources.size,
  verified: ['Real wall openings by raycasting', 'Stair tread/riser alignment', 'Five camera fits at three aspect ratios', 'Every owned GPU resource disposed exactly once', preservation] };
await writeFile('qa/refinement/geometry-check.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
