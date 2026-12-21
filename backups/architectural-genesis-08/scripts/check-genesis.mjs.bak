import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { LineSegments } from 'three';
import { createResidenceGraph, disposeResidence } from '../src/lib/three/residence-geometry.ts';
import { createGenesisRenderer, genesisDuration, segmentProgress } from '../src/lib/three/residence-genesis.ts';

const { root, segments } = createResidenceGraph();
const renderer = createGenesisRenderer(root);
const visibility = { primary: true, secondary: true, detail: true };
const counts = { primary: 0, secondary: 0, detail: 0, filtered: 0 };
for (const segment of renderer.segments) { counts[segment.category]++; if (!segment.included) counts.filtered++; }
assert.equal(renderer.segments.length, segments.length);
assert.equal(renderer.batchCount, 62);
const catalog = new Map(renderer.segments.map(segment => [segment.id, segment]));
const batches = [];
root.traverse(object => { if (object instanceof LineSegments && object.name === 'architectural-lines') batches.push(object); });
const signature = () => batches.map(batch => [...batch.geometry.getAttribute('position').array].map(value => value.toFixed(4)).join(',')).join('|');
const examine = (time, representation) => {
  renderer.update(time, representation, visibility);
  let maxError = 0, growing = 0, complete = 0, absent = 0;
  for (const batch of batches) {
    const position = batch.geometry.getAttribute('position');
    const [ax, ay, az] = batch.parent.position.toArray();
    for (const [index, id] of batch.userData.segmentIds.entries()) {
      const segment = catalog.get(id);
      const progress = representation === 'cinematic' && !segment.included ? 0 : segmentProgress(segment, time);
      const expected = segment.start.map((coordinate, axis) => coordinate + (segment.end[axis] - coordinate) * progress);
      const measured = [position.getX(index * 2 + 1) + ax, position.getY(index * 2 + 1) + ay, position.getZ(index * 2 + 1) + az];
      maxError = Math.max(maxError, ...expected.map((coordinate, axis) => Math.abs(coordinate - measured[axis])));
      if (progress === 0) absent++; else if (progress === 1) complete++; else growing++;
    }
  }
  assert.ok(maxError < .00001, `Endpoint mismatch at ${time}: ${maxError}`);
  return { time, representation, growing, complete, absent, maxError };
};
const states = [0, .25, .5, .75, 1].map(fraction => examine(genesisDuration * fraction, 'cinematic'));
assert.equal(states[0].growing + states[0].complete, 0);
assert.ok(states[1].growing > 0 && states[2].complete > states[1].complete && states[3].complete > states[2].complete);
assert.equal(states[4].growing, 0);
const finalSignature = signature();
examine(0, 'cinematic');
const zeroSignature = signature();
examine(2.5, 'cinematic');
examine(0, 'cinematic');
assert.equal(signature(), zeroSignature, 'Reverse must restore identical empty buffers');
examine(genesisDuration, 'cinematic');
assert.equal(signature(), finalSignature, 'Restart must reproduce identical final buffers');
const technical = examine(genesisDuration, 'technical');
assert.equal(technical.complete, segments.length, 'Technical mode retains every line');
const before = performance.now();
for (let index = 0; index < 300; index++) renderer.update(genesisDuration * index / 299, 'cinematic', visibility);
const updateMs = (performance.now() - before) / 300;
renderer.dispose();
for (const batch of batches) assert.equal(batch.geometry.getAttribute('color'), undefined);
disposeResidence(root);
const report = { counts, batches: batches.length, states, technical, averageCpuUpdateMs: updateMs,
  positionBufferBytes: segments.length * 2 * 3 * 4, colorBufferBytes: segments.length * 2 * 3 * 4,
  checks: ['zero state', 'individual segment growth', 'reverse/restart determinism', 'technical coverage', 'cleanup'] };
await mkdir('qa/genesis', { recursive: true });
await writeFile('qa/genesis/geometry-check.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
