import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Scene,Mesh,InstancedMesh,Color} from 'three';
import {createArtDirection} from '../src/lib/three/residence-art.ts';
import {artLight,directions,gardenOptions,gardens} from '../src/lib/three/residence-art-presets.ts';
import {createResidenceGraph,disposeResidence} from '../src/lib/three/residence-geometry.ts';
import {createFormationRenderer} from '../src/lib/three/residence-formation.ts';
import {defaultMaterializationOptions} from '../src/lib/three/residence-materialization.ts';
import {createCinematicRig} from '../src/lib/three/residence-cinematic.ts';
import {createArchitecturalEnvironment} from '../src/lib/three/residence-environment.ts';

const backup='backups/architectural-genesis-06/';
const files=JSON.parse(await readFile(backup+'snapshot.json','utf8'));
const hash=async f=>createHash('sha256').update(await readFile(f)).digest('hex');
const changes=[];
for(const [path,expected] of Object.entries(files)){
 assert.equal(await hash(backup+path+'.bak'),expected);
 // Formation acquired an opt-in path in 07. Keep the 06 preservation
 // check against its archived source, then exercise the live baseline below.
 if(path==='src/lib/three/residence-formation.ts'){
  assert.equal(await hash('backups/architectural-genesis-07/'+path+'.bak'),expected);
 }
 if(await hash(path)!==expected)changes.push(path);
}
assert.deepEqual(changes.map(s=>s.split('/').pop()).sort(),['ResidenceCanvas.tsx','ResidenceModel.tsx','ResidenceViewer.tsx','residence-formation.ts']);
const scene=new Scene(),{root,segments}=createResidenceGraph();
scene.add(root);scene.background=new Color();
const originals=[];
root.traverse(o=>{if(o instanceof Mesh)originals.push([o,o.geometry,o.material,o.material.onBeforeCompile,o.material.toJSON(),o.matrix.toArray()]);});
const renderer=createFormationRenderer(root,true);
const matter={...defaultMaterializationOptions,cinematic:true},visibility={primary:true,secondary:true,detail:true};
const render=t=>renderer.update(t,'cinematic',visibility,false,1,matter);
render(0);
const rig=createCinematicRig(scene,{shadowMap:{}});
const environment=createArchitecturalEnvironment();scene.add(environment.root);
const art=createArtDirection(scene),geometries=new Set(),materials=new Set(),batches=[];
art.root.traverse(o=>{if(o instanceof Mesh){geometries.add(o.geometry);materials.add(o.material);if(o instanceof InstancedMesh)batches.push(o);}});
assert.equal(segments.length,4970);assert.equal(renderer.components.length,404);
const lights=Object.keys(directions).map(artLight);
const signature=()=>JSON.stringify([art.uniforms,art.root.children.map(o=>o.visible),scene.environmentIntensity]);
const signatures=[];
for(const [i,id] of Object.keys(directions).entries()){
 const update=t=>{render(t);rig.update(t,lights[i],28);art.update(t,id,lights[i]);};
 update(0);assert.ok(batches.every(o=>!o.visible));
 update(10.2);const partial=signature();
 update(13);signatures.push(signature());assert.ok(batches.every(o=>o.visible));
 update(0);update(10.2);assert.equal(signature(),partial);
 art.update(13,id,{...lights[i],interior:false});assert.ok(batches.every(o=>!o.visible));
}
assert.equal(new Set(signatures).size,3);
const totals={};
for(const name of Object.keys(gardens)){
 environment.update(13,gardenOptions(name));
 totals[name]=environment.batches.reduce((n,b)=>n+(b.mesh.visible?b.mesh.count:0),0);
}
assert.equal(totals.bare,0);assert.ok(totals.full>totals.treeless&&totals.treeless>totals.low);
let started=performance.now();
for(let i=0;i<10000;i++)art.update((i%131)*.1,'noir',lights[2]);
const cpuMs=(performance.now()-started)/10000;
const staticBytes=[...geometries].reduce((n,g)=>n+Object.values(g.attributes).reduce((v,a)=>v+a.array.byteLength,0)+(g.index?.array.byteLength??0),0)+batches.reduce((sum,o)=>sum+o.instanceMatrix.array.byteLength,0);
const owned=[...geometries,...materials,...batches];
let released=0;owned.forEach(obj=>obj.addEventListener('dispose',()=>released++));
art.dispose();art.dispose();assert.equal(released,owned.length);assert.equal(art.root.parent,null);
environment.dispose();rig.dispose();renderer.dispose();
for(const [o,g,m,hook,json,matrix] of originals){
 assert.equal(o.geometry,g);assert.equal(o.material,m);assert.equal(o.material.onBeforeCompile,hook);
 assert.deepEqual(m.toJSON(),json);assert.deepEqual(o.matrix.toArray(),matrix);
}
disposeResidence(root);
const report={changes,segments:segments.length,meshes:originals.length,totals,cpuMs,staticBytes,geometries:geometries.size,materials:materials.size,instances:batches.map(o=>o.count),released,assetBytesAdded:0};
await writeFile('qa/final-art-direction/technical.json',JSON.stringify(report,null,2));console.log(report);
