import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {verifyInstitutional} from './verify-institutional.mjs';
import {Vector3,LineSegments,InstancedMesh,MeshStandardMaterial} from 'three';
import {createResidenceGraph,setArchitecturalSegmentProgress,setArchitecturalComponentVisible,setArchitecturalStageMaterial,disposeResidence} from '../src/lib/three/residence-geometry.ts';
import {constructionStages} from '../src/lib/three/residence-stages.ts';

for(const [source,snapshot] of [
 ['src/lib/three/residence-architecture.ts','qa/construction/approved-architecture.txt'],
 ['src/lib/three/residence-materials.ts','qa/construction/approved-materials.txt'],
 ['src/lib/three/residence-presentation.ts','qa/construction/approved-lighting.txt'],
]) assert.equal(await readFile(source,'utf8'),await readFile(snapshot,'utf8'),source);
const preservation = await verifyInstitutional();

const {root,segments}=createResidenceGraph();
assert.equal(root.children.length,constructionStages.length);
assert.deepEqual(root.children.map(c=>c.name),constructionStages.map(([id])=>id));
assert.equal(new Set(segments.map(s=>s.id)).size,segments.length);
assert.ok(segments.every((s,i)=>s.order===i&&s.length>0&&Math.abs(new Vector3(...s.start).distanceTo(new Vector3(...s.end))-s.length)<.00003));
const endpointKey=s=>[s.start,s.end].map(p=>p.map(v=>v.toFixed(4)).join(',')).sort().join('|');
assert.equal(new Set(segments.map(endpointKey)).size,segments.length,'No duplicate geometric lines');
let maxEndpointError=0,lineBatches=0;
root.updateMatrixWorld(true);
for(const stage of root.children)for(const assembly of stage.children){
 const wire=assembly.getObjectByName('architectural-lines');if(!(wire instanceof LineSegments))continue;lineBatches++;
 const positions=wire.geometry.attributes.position;
 for(let i=0;i<wire.userData.segmentIds.length;i++){
  const s=segments.find(s=>s.id===wire.userData.segmentIds[i]);assert.ok(s);
  for(const [j,target] of [[0,s.start],[1,s.end]]){
   const point=new Vector3().fromBufferAttribute(positions,i*2+j).applyMatrix4(wire.matrixWorld);
   maxEndpointError=Math.max(maxEndpointError,point.distanceTo(new Vector3(...target)));
  }
 }
}
assert.ok(maxEndpointError<.0001,`Line/surface coordinates drifted: ${maxEndpointError}`);
const segment=segments.find(s=>s.componentId.startsWith('upper-balcony/'));
assert.ok(setArchitecturalSegmentProgress(root,segment.id,.25));
const assembly=root.getObjectByName('upper-balcony'),wire=assembly.getObjectByName('architectural-lines');
const index=wire.userData.segmentIds.indexOf(segment.id),localEnd=new Vector3().fromBufferAttribute(wire.geometry.attributes.position,index*2+1);
const expected=new Vector3(...segment.start).lerp(new Vector3(...segment.end),.25);
assert.ok(localEnd.applyMatrix4(wire.matrixWorld).distanceTo(expected)<.0001);
assembly.rotation.y=.12;root.updateMatrixWorld(true);
assert.ok(new Vector3().fromBufferAttribute(wire.geometry.attributes.position,index*2+1).applyMatrix4(wire.matrixWorld).distanceTo(expected)>.01,'Group transform must move its lines');
const slat=root.getObjectByName('ground-main-screen').getObjectByName('instances');assert.ok(slat instanceof InstancedMesh);
const instanceIndex=slat.userData.instanceIds.indexOf('slat-001');
assert.ok(setArchitecturalComponentVisible(root,'ground-main-screen/slat-001',false));
const hidden=new (await import('three')).Matrix4();slat.getMatrixAt(instanceIndex,hidden);assert.equal(hidden.determinant(),0);
assert.ok(setArchitecturalComponentVisible(root,'ground-main-screen/slat-001',true));slat.getMatrixAt(instanceIndex,hidden);assert.notEqual(hidden.determinant(),0);
const stage=root.getObjectByName('04-columns'),surface=stage.getObjectByName('surface'),originalMaterial=surface.material;
const override=new MeshStandardMaterial({color:'#ff0000'});assert.ok(setArchitecturalStageMaterial(root,'04-columns',override));assert.equal(surface.material,override);
assert.ok(setArchitecturalStageMaterial(root,'04-columns',null));assert.equal(surface.material,originalMaterial);
const counts=Object.fromEntries(constructionStages.map(([id])=>[id,segments.filter(s=>s.group===id).length]));
disposeResidence(root);
const report={stageGroups:constructionStages.length,segments:segments.length,lineBatches,maxEndpointError,stageSegmentCounts:counts,validated:['Approved geometry/materials/lighting unchanged',preservation,'No duplicate endpoints','Individual line progress','Assembly transform follows lines','Instanced component hide and restore','Resource disposal']};
await writeFile('qa/construction/structure-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
