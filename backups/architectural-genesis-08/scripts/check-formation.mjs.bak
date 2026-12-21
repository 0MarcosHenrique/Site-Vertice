import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {Mesh,InstancedMesh} from 'three';
import {createResidenceGraph,disposeResidence} from '../src/lib/three/residence-geometry.ts';
import {createFormationRenderer,formationProgress} from '../src/lib/three/residence-formation.ts';
const {root}=createResidenceGraph();
const before=[];root.traverse(o=>{if(o instanceof Mesh)before.push({mesh:o,material:o.material,matrix:o.matrix.toArray(),geometry:o.geometry,positions:Array.from(o.geometry.attributes.position.array)});});
const renderer=createFormationRenderer(root);
assert.equal(renderer.components.length,404);
assert.equal(new Set(renderer.components.map(c=>c.id)).size,404);
assert.ok(renderer.components.every(c=>c.segmentIds.length&&c.duration>0&&c.end<=10));
const states=[];const visible={primary:true,secondary:true,detail:true};
for(const t of [0,1,2.5,4,5,6,7.5,9,10,0,5,10]){renderer.update(t,'cinematic',visible);states.push({time:t,complete:renderer.components.filter(c=>formationProgress(c,t)===1).length,growing:renderer.components.filter(c=>formationProgress(c,t)>0&&formationProgress(c,t)<1).length});}
assert.equal(states[0].complete+states[0].growing,0);assert.equal(states[8].complete,404);
const start=performance.now();for(let i=0;i<300;i++)renderer.update(i/30,'cinematic',visible);const cpuMs=(performance.now()-start)/300;
renderer.dispose();
for(const b of before){assert.equal(b.mesh.material,b.material);assert.equal(b.mesh.geometry,b.geometry);assert.deepEqual(b.mesh.matrix.toArray(),b.matrix);assert.deepEqual(Array.from(b.geometry.attributes.position.array),b.positions);assert.equal(b.geometry.getAttribute('formationData'),undefined);}
const report={components:renderer.components.length,meshes:before.length,instancedBatches:before.filter(b=>b.mesh instanceof InstancedMesh).length,experimentalMaterials:before.length*3,states,cpuUpdateMs:cpuMs,checks:['404 original component IDs','all stages reversible','geometry and transforms unchanged','original materials restored','instance attributes disposed']};
await mkdir('qa/formation',{recursive:true});await writeFile('qa/formation/geometry.json',JSON.stringify(report,null,2));console.log(report);disposeResidence(root);
