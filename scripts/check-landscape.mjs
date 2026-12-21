import assert from 'node:assert/strict';
import { createArchitecturalEnvironment, defaultEnvironmentOptions } from '../src/lib/three/residence-environment.ts';
import { refinePlanting } from '../src/lib/three/landscape-refinement.ts';

const environment = createArchitecturalEnvironment();
const terrain = environment.root.getObjectByName('environment-terrain');
const rock = environment.root.getObjectByName('environment-minerals-1');
const original = rock.instanceMatrix.array.slice();

function inspect() {
  const restore = refinePlanting(environment.root);
  const shader = {uniforms: {}, vertexShader: '', fragmentShader: ''};
  terrain.material.onBeforeCompile(shader);
  const contact = shader.uniforms.bedContact.value;
  function sample(time, compact = false) {
    environment.update(time, defaultEnvironmentOptions, compact);
    terrain.onBeforeRender();
    return contact.image.data.slice();
  }
  try {
    const final = sample(13);
    assert.ok(final.some(value => value > 0));
    assert.ok(sample(6).every(value => value === 0));
    const stones = sample(9);
    assert.ok(stones.some((value, index) => index % 4 === 0 && value > 0));
    assert.ok(stones.every((value, index) => index % 4 !== 1 || value === 0));
    assert.notDeepEqual(sample(13, true), final);
    assert.deepEqual(sample(13), final);
    const version = contact.version;
    sample(13);
    assert.equal(contact.version, version);
    return final;
  } finally {
    restore();
    assert.deepEqual(rock.instanceMatrix.array, original);
    assert.equal(rock.morphTexture, null);
  }
}

try {
  assert.deepEqual(inspect(), inspect());
  console.log('OK: seek, compact density, contact map reuse, cleanup and deterministic remount');
} finally {
  environment.dispose();
}
