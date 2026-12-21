import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {Mesh,LineSegments,Scene,Color} from 'three';
import {createResidenceGraph,disposeResidence} from '../src/lib/three/residence-geometry.ts';
import {createFormationRenderer} from '../src/lib/three/residence-formation.ts';
import {createGenesisRenderer} from '../src/lib/three/residence-genesis.ts';
import {createCameraChoreography,defaultChoreographyOptions} from '../src/lib/three/residence-choreography.ts';
import {createArchitecturalEnvironment} from '../src/lib/three/residence-environment.ts';
import {defaultMaterializationOptions} from '../src/lib/three/residence-materialization.ts';
import {createArtDirection} from '../src/lib/three/residence-art.ts';
import {artLight,gardenOptions} from '../src/lib/three/residence-art-presets.ts';
import {createCinematicRig} from '../src/lib/three/residence-cinematic.ts';

const tag=process.argv[2]||'optimized',opt=tag!=='before';
const dir='qa/performance-engineering/'+tag;
await mkdir(dir,{recursive:true});
const backup='backups/architectural-genesis-07/';
const manifest=JSON.parse(await readFile(backup+'snapshot.json'));
const hash=async f=>createHash('sha256').update(await readFile(f)).digest('hex');
const changes=[];
for(const [file,digest] of Object.entries(manifest)){
 assert.equal(await hash(backup+file+'.bak'),digest,file);
 if(await hash(file)!==digest)changes.push(file);
}
const chunks={};
for(const f of await readdir('dist/_astro'))if(f.endsWith('.js')){
 const bytes=await readFile('dist/_astro/'+f);
 chunks[f]={raw:bytes.length,gzip:gzipSync(bytes).length,diagnostics:bytes.includes('Performance Engineering')};
}
const times=Array.from({length:781},(_,i)=>i/60);
const samples={};
function measure(id,fn){
 const runs=samples[id]=[];
 for(let i=0;i<4;i++){
  const data=[];
  for(const t of times){const start=performance.now();fn(t);data.push(performance.now()-start);}
  if(i)runs.push(data);
 }
}
const scene=new Scene();scene.background=new Color();
const {root,segments}=createResidenceGraph();scene.add(root);
root.userData.optimizeFormation=opt;
const show={primary:true,secondary:true,detail:true};
const line=createGenesisRenderer(root);
const info={segments:segments.length,cinematic:line.segments.filter(s=>s.included).length,batches:line.batchCount,stages:root.children.length};
measure('standaloneLines',t=>line.update(.5+(t-.5)/1.65,'cinematic',show));line.dispose();
const originals=[],wires=[];
root.traverse(o=>{if(o instanceof Mesh)originals.push([o,o.geometry,o.material,o.matrix.clone(),o.customDepthMaterial]);if(o instanceof LineSegments)wires.push(o)});
const prepare=[];
let renderer;
for(let i=0;i<5;i++){
 const start=performance.now();renderer=createFormationRenderer(root,true);prepare.push(performance.now()-start);
 if(i<4)renderer.dispose();
}
const matter={...defaultMaterializationOptions,cinematic:true};
const update=t=>renderer.update(t,'cinematic',show,false,1,matter);
update(0);
const rig=createCinematicRig(scene,{shadowMap:{}}),environment=createArchitecturalEnvironment(),camera=createCameraChoreography();
scene.add(environment.root);
const art=createArtDirection(scene),light=artLight('noir'),garden={...gardenOptions('low'),lawn:false};
const logic=t=>{update(t);camera.sample(t,16/9,defaultChoreographyOptions);rig.update(t,light,camera.state.position.length());environment.update(t,garden);art.update(t,'noir',light)};
measure('formationAndLines',update);
measure('camera',t=>camera.sample(t,16/9,defaultChoreographyOptions));
measure('environment',t=>environment.update(t,garden));
measure('rigAndArt',t=>{rig.update(t,light,30);art.update(t,'noir',light)});
measure('logic',logic);
if(renderer.updateLines)measure('lines',t=>renderer.updateLines(t,show,1));
Object.assign(info,{components:renderer.components.length,solid:originals.length,instanced:originals.filter(([o])=>o.isInstancedMesh).length,temporary:renderer.materialCount??originals.length*3,glass:originals.filter(([o])=>o.material.isMeshPhysicalMaterial).length,environment:environment.stats});
const signature=t=>{
 logic(t);
 const sha=createHash('sha256');
 for(const w of wires)if(w.visible)sha.update(w.uuid).update(w.geometry.attributes.position.array).update(w.geometry.attributes.color.array);
 return sha.update(JSON.stringify(originals.map(([o])=>o.visible))).digest('hex');
};
const state=times.filter((_,i)=>i%13===0).map(t=>[t,signature(t)]);
for(const [t,s] of state.reverse())assert.equal(signature(t),s,'reverse at '+t);
assert.equal(info.components,404);assert.equal(info.stages,14);assert.equal(info.segments,4970);assert.equal(info.cinematic,2398);
art.dispose();environment.dispose();rig.dispose();renderer.dispose();
for(const [o,g,m,matrix,d] of originals){assert.equal(o.geometry,g);assert.equal(o.material,m);assert.ok(o.matrix.equals(matrix));assert.equal(o.customDepthMaterial,d);}
disposeResidence(root);
const averages=Object.fromEntries(Object.entries(samples).map(([k,v])=>[k,v.map(a=>a.reduce((s,i)=>s+i,0)/a.length)]));
const report={changes,info,prepare,averages,chunks,samples};
console.log({...report,samples:undefined});
await writeFile(dir+'/technical.json',JSON.stringify(report,null,2));
