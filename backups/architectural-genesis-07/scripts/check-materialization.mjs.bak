import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {Mesh} from 'three';
import {createResidenceGraph,disposeResidence} from '../src/lib/three/residence-geometry.ts';
import {createFormationRenderer} from '../src/lib/three/residence-formation.ts';
import {materializationProgress,defaultMaterializationOptions} from '../src/lib/three/residence-materialization.ts';
const {root}=createResidenceGraph();const originals=[];root.traverse(o=>{if(o instanceof Mesh)originals.push({o,material:o.material,geo:o.geometry,positions:[...o.geometry.attributes.position.array]});});
const r=createFormationRenderer(root,true),v={primary:true,secondary:true,detail:true};
assert.equal(r.components.length,404);assert.ok(r.components.every(c=>c.materialName&&c.materialStart>=c.start&&c.materialEnd<=12));
const states=[0,1.3,3.25,5.2,6.5,7.8,9.75,11.7,13].map(t=>({time:t,complete:r.components.filter(c=>materializationProgress(c.start,t)===1).length,partial:r.components.filter(c=>{const p=materializationProgress(c.start,t);return p>0&&p<1;}).length}));
assert.equal(states[0].complete,0);assert.equal(states.at(-1).complete,404);assert.ok(states.some(s=>s.partial>0));
const signature=()=>{const a=[];root.traverse(o=>{if(o.name==='architectural-lines')a.push(...o.geometry.attributes.position.array,...o.geometry.attributes.color.array);});return a;};
r.update(7.8,'cinematic',v,true,1,defaultMaterializationOptions);const a=signature();r.update(13,'cinematic',v);r.update(0,'cinematic',v);r.update(7.8,'cinematic',v);assert.deepEqual(signature(),a);
const t=performance.now();for(let i=0;i<300;i++)r.update(i*13/299,'cinematic',v);const cpu=(performance.now()-t)/300;
r.dispose();for(const b of originals){assert.equal(b.o.material,b.material);assert.equal(b.o.geometry,b.geo);assert.deepEqual([...b.geo.attributes.position.array],b.positions);}
await mkdir('qa/materialization',{recursive:true});const report={components:404,states,cpuMs:cpu,checks:['metadata derived from existing components','initial/final endpoints','deterministic reverse buffers','original materials and geometry restored']};await writeFile('qa/materialization/geometry.json',JSON.stringify(report,null,2));console.log(report);disposeResidence(root);
