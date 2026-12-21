import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {profiles,resolution,adaptiveResolution} from '../src/lib/three/residence-quality.ts';
import {createResidenceGraph,disposeResidence} from '../src/lib/three/residence-geometry.ts';
import {createFormationRenderer} from '../src/lib/three/residence-formation.ts';
import {defaultMaterializationOptions} from '../src/lib/three/residence-materialization.ts';
import {LineSegments,Mesh} from 'three';

const report={profiles:{},comparisons:0};
for(const [id,p] of Object.entries(profiles)){
 const control=adaptiveResolution(id,2);
 let t=1;const steps=[];
 const advance=(ticks,ms)=>{for(let i=0;i<ticks;i++){
  t+=ms;const dpr=control.sample(t);
  assert.ok(dpr>=p.min&&dpr<=p.max);
  if(dpr!==steps.at(-1)?.dpr)steps.push({t,dpr});
 }};
 advance(24,42);assert.equal(steps.length,1);
 advance(400,42);assert.equal(steps.at(-1).dpr,p.min);
 control.reset();advance(1,5000);assert.equal(steps.at(-1).dpr,p.min);
 advance(3600,12);assert.equal(steps.at(-1).dpr,p.max);
 assert.equal(resolution(id,3),p.max);
 report.profiles[id]=steps;
}
function rig(opt){
 const {root}=createResidenceGraph();
 root.userData.optimizeFormation=opt;
 const lines=[],objects=[];
 root.traverse(o=>{if(o instanceof LineSegments)lines.push(o);if(o instanceof Mesh)objects.push(o);});
 const engine=createFormationRenderer(root,true);
 return {root,engine,lines,objects};
}
const a=rig(false),b=rig(true);
const matter={...defaultMaterializationOptions,cinematic:true};
for(const t of [0,13,12,8.3,1.3,4.56,7.8,6.5,9.75,3.25,0,...Array.from({length:131},(_,i)=>i/10)]){
 const visibility={primary:t!==1.3,secondary:t!==4.56,detail:t!==7.8};
 const gain=t===6.5?0:t===8.3?.3:1;
 for(const r of [a,b])r.engine.update(t,'cinematic',visibility,false,gain,matter);
 for(let j=0;j<a.lines.length;j++){
  const aa=a.lines[j],bb=b.lines[j];
  const {color,position}=aa.geometry.attributes;
  if(!bb.visible){
   for(let k=0;k<position.count;k+=2)if(color.getW(k)>0)assert.ok([0,1,2].every(c=>position.getComponent(k,c)===position.getComponent(k+1,c)),'visible line culled');
  }else{
   assert.deepEqual(position.array,bb.geometry.attributes.position.array);
   // Excluded, collapsed segments never reach rasterization and retain their
   // original alpha in the selective path. Check both ends of every real line.
   for(let k=0;k<position.count;k+=2){
    if([0,1,2].every(c=>position.getComponent(k,c)===position.getComponent(k+1,c)))continue;
    for(let n=k;n<=k+1;n++)for(let c=0;c<4;c++)assert.equal(color.getComponent(n,c),bb.geometry.attributes.color.getComponent(n,c));
   }
  }
  report.comparisons++;
 }
}
assert.equal(a.engine.materialCount,414);assert.equal(b.engine.materialCount,257);
for(const r of [a,b]){
 r.engine.dispose();r.engine.dispose();
 assert.ok(r.objects.every(o=>o.visible&&!o.customDepthMaterial));disposeResidence(r.root);
}
console.log(report.comparisons);
await writeFile('qa/performance-engineering/quality.json',JSON.stringify(report,null,2));
