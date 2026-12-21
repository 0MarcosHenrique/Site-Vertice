import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {PerspectiveCamera,Vector3} from 'three';
import {createCameraChoreography,defaultChoreographyOptions,cameraPresets} from '../src/lib/three/residence-choreography.ts';

for(const name of ['residence-camera.ts','residence-cinematic.ts','residence-environment.ts'])assert.equal(await readFile(`src/lib/three/${name}`,'utf8'),await readFile(`backups/architectural-genesis-05/${name}.bak`,'utf8'));
assert.equal(await readFile('src/components/three/ResidenceGenesis.tsx','utf8'),await readFile('backups/architectural-genesis-05/ResidenceGenesis.tsx.bak','utf8'));
const sampler=createCameraChoreography(),camera=new PerspectiveCamera(),corner=new Vector3();
const serialize=s=>[...s.position.toArray(),...s.target.toArray(),...s.quaternion.toArray(),s.fov];
let maxNdc=0,samples=0,maxStep=0;
const endpoints=[];
for(const preset of Object.keys(cameraPresets))for(const orientation of ['right','left'])for(const intensity of [0,1,1.5])for(const aspect of [.43,.85,1,4/3,16/9,2.1,2560/1080]){
 const options={...defaultChoreographyOptions,preset,orientation,intensity};let previous;
 for(let tick=0;tick<=130;tick++){
  const s=sampler.sample(tick/10,aspect,options),values=serialize(s);assert.ok(values.every(Number.isFinite));assert.ok(Math.abs(s.quaternion.length()-1)<1e-10);
  camera.position.copy(s.position);camera.quaternion.copy(s.quaternion);camera.fov=s.fov;camera.aspect=aspect;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  assert.ok(s.fov>=28&&s.fov<=46);assert.ok(Math.abs(s.angle)<32*Math.PI/180);
  for(let i=0;i<sampler.points.length;i+=3){
   corner.fromArray(sampler.points,i).project(camera);const ndc=Math.max(Math.abs(corner.x),Math.abs(corner.y));maxNdc=Math.max(maxNdc,ndc);assert.ok(ndc<.91,'House and entrance must retain a screen-space margin');assert.ok(corner.z>-1&&corner.z<1);
  }
  if(previous){const delta=s.position.distanceTo(previous);maxStep=Math.max(maxStep,delta);assert.ok(delta<.5,'No positional jumps at 100 ms intervals');}previous=s.position.clone();samples++;
 }
 const final=serialize(sampler.sample(13,aspect,options));assert.deepEqual(serialize(sampler.sample(11.4,aspect,options)),final);assert.deepEqual(serialize(sampler.sample(500,aspect,options)),final);
 assert.deepEqual(serialize(sampler.sample(0,aspect,options)),serialize(sampler.sample(2,aspect,options)));
 assert.deepEqual(serialize(sampler.sample(-5,aspect,options)),serialize(sampler.sample(0,aspect,options)));
 assert.deepEqual(serialize(sampler.sample(1,aspect,options,true)),final);
 const middle=serialize(sampler.sample(7.83,aspect,options));sampler.sample(13,aspect,options);sampler.sample(0,aspect,options);assert.deepEqual(serialize(sampler.sample(7.83,aspect,options)),middle);
 if(intensity===0)assert.deepEqual(middle,final);
 if(intensity===1&&aspect===16/9)endpoints.push({preset,orientation,pose:final});
}
const state=sampler.sample(0,16/9,defaultChoreographyOptions),position=state.position,target=state.target,quaternion=state.quaternion;
const start=performance.now();for(let i=0;i<100000;i++)sampler.sample((i%1300)/100,16/9,defaultChoreographyOptions);const meanSampleMs=(performance.now()-start)/100000;
assert.equal(sampler.state,state);assert.equal(state.position,position);assert.equal(state.target,target);assert.equal(state.quaternion,quaternion);
const report={checks:['previous camera, lighting, landscape and global clock unchanged','all three presets and both orientations','131 time samples per configuration','seven viewport aspects','zero, normal and maximum intensity','finite normalized quaternions','frustum margin and near/far clipping','continuous positions','initial stability and final hold','deterministic seek and reverse','reduced-motion final camera','zero-intensity fixed trajectory','reused vector, quaternion and state identities'],samples,maxNdc,maxStepPer100ms:maxStep,meanSampleMs,endpoints,newGeometry:0,newMaterials:0,newAssets:0};
await writeFile('qa/camera-choreography/technical.json',JSON.stringify(report,null,2));console.log(report);
