import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {Mesh} from 'three';
import {createArchitecturalEnvironment,createEnvironmentCatalog,defaultEnvironmentOptions} from '../src/lib/three/residence-environment.ts';
import {createResidenceGraph,disposeResidence} from '../src/lib/three/residence-geometry.ts';
import {createResidenceLandscape,disposeLandscape} from '../src/lib/three/residence-landscape.ts';

for(const name of ['residence-cinematic.ts','residence-landscape.ts']) assert.equal(await readFile(`src/lib/three/${name}`,'utf8'),await readFile(`backups/architectural-genesis-04b/${name}.bak`,'utf8'));
for(const name of ['ResidenceCinematic.tsx','ResidenceGenesis.tsx','ResidenceSetting.tsx']) assert.equal(await readFile(`src/components/three/${name}`,'utf8'),await readFile(`backups/architectural-genesis-04b/${name}.bak`,'utf8'));
const oldLandscape=createResidenceLandscape(),oldCounts=oldLandscape.userData.counts;disposeLandscape(oldLandscape);
const {root:house}=createResidenceGraph(),before=[];
house.traverse(o=>{if(o instanceof Mesh)before.push({o,geometry:o.geometry,position:[...o.geometry.attributes.position.array],matrix:o.matrix.toArray(),material:o.material,json:JSON.stringify(o.material.toJSON())});});
const a=createEnvironmentCatalog(),b=createEnvironmentCatalog();assert.deepEqual(a,b);assert.equal(new Set(a.map(i=>i.id)).size,a.length);
assert.ok(a.every(i=>i.position.every(Number.isFinite)&&i.scale.every(v=>v>0)));
assert.ok(a.filter(i=>['lawn','ornamental','shrubs','minerals'].includes(i.category)).every(i=>!(i.position[0]>.6&&i.position[0]<5.02&&i.position[2]>5.7&&i.position[2]<12.9)),'Circulation must stay clear');
const environment=createArchitecturalEnvironment(),signature=()=>environment.root.children.map(o=>[o.name,o.visible,o.count]);
const samples=[];for(const preset of ['minimal','architectural','cinematic']){
 const options={...defaultEnvironmentOptions,preset};environment.update(13,options);
 samples.push({preset,batches:environment.batches.filter(b=>b.mesh.visible).length,instances:environment.batches.reduce((s,b)=>s+(b.mesh.visible?b.mesh.count:0),0),triangles:environment.batches.reduce((s,b)=>s+(b.mesh.visible?b.mesh.count*(b.mesh.geometry.index?.count??b.mesh.geometry.attributes.position.count)/3:0),2)});
 environment.update(10.7,options);const partial=signature();environment.update(13,options);environment.update(0,options);assert.ok(environment.root.children.every(o=>!o.visible));environment.update(10.7,options);assert.deepEqual(signature(),partial);
}
assert.ok(samples[0].instances<samples[1].instances&&samples[1].instances<samples[2].instances);
environment.update(13,{...defaultEnvironmentOptions,preset:'cinematic',trees:false});assert.ok(environment.batches.filter(b=>['trees','branches'].includes(b.category)).every(b=>!b.mesh.visible));
environment.update(13,defaultEnvironmentOptions,true);const compactInstances=environment.batches.reduce((s,b)=>s+(b.mesh.visible?b.mesh.count:0),0);assert.ok(compactInstances<samples[1].instances);
const start=performance.now();for(let i=0;i<1000;i++)environment.update(i*13/999,defaultEnvironmentOptions);const cpuUpdateMs=(performance.now()-start)/1000;
const geometries=new Set(),materials=new Set();environment.root.traverse(o=>{if(o instanceof Mesh){geometries.add(o.geometry);materials.add(o.material);if(o.customDepthMaterial)materials.add(o.customDepthMaterial);}});
let disposedGeometries=0,disposedMaterials=0,disposedInstances=0;
for(const g of geometries)g.addEventListener('dispose',()=>disposedGeometries++);
for(const m of materials)m.addEventListener('dispose',()=>disposedMaterials++);
for(const b of environment.batches)b.mesh.addEventListener('dispose',()=>disposedInstances++);
environment.dispose();environment.dispose();assert.equal(disposedGeometries,geometries.size);assert.equal(disposedMaterials,materials.size);assert.equal(disposedInstances,environment.stats.instancedBatches);assert.equal(environment.root.children.length,0);
for(const b of before){assert.equal(b.o.geometry,b.geometry);assert.deepEqual([...b.geometry.attributes.position.array],b.position);assert.deepEqual(b.o.matrix.toArray(),b.matrix);assert.equal(b.o.material,b.material);assert.equal(JSON.stringify(b.material.toJSON()),b.json);}disposeResidence(house);
const report={checks:['04A lights, environment and timeline unchanged','old landscape unchanged','deterministic distribution','circulation clear','all presets reversible','zero state empty','trees toggle','compact density','idempotent resource disposal','approved house untouched'],oldLandscape:oldCounts,stats:environment.stats,samples,compactInstances,cpuUpdateMs,disposedGeometries,disposedMaterials,disposedInstances,assetBytesAdded:0};
await writeFile('qa/architectural-environment/technical.json',JSON.stringify(report,null,2));console.log(report);
