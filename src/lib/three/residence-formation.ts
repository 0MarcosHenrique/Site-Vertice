import {selectiveLines} from './residence-selective-lines.ts';
import {Box3,Vector3,Matrix4,Mesh,InstancedMesh,InstancedBufferAttribute,Float32BufferAttribute,MeshStandardMaterial,MeshDepthMaterial,RGBADepthPacking,LineSegments,Material,type Group} from 'three';
import {createGenesisRenderer,scheduleGenesisSegments,type GenesisRepresentation,type GenesisVisibility} from './residence-genesis.ts';
import type {ArchitecturalSegment} from './residence-lines.ts';
import {createMaterializationUniforms,patchMaterialization,defaultMaterializationOptions,type MaterializationOptions} from './residence-materialization.ts';
export const formationDuration=10;
export interface FormationComponent {id:string;group:string;segmentIds:string[];traceStart:number;start:number;duration:number;end:number;axis:number;min:number;max:number;materialName?:string;materialStart?:number;materialDuration?:number;materialEnd?:number;}
export const formationProgress=(c:FormationComponent,time:number)=>Math.max(0,Math.min(1,(time-c.start)/c.duration));
/** Catalog is derived from real mesh/instance IDs and the existing segment ownership. */
export function createFormationRenderer(root:Group,materialization=false){
 const optimized=materialization&&root.userData.optimizeFormation===true;
 const segments=root.userData.segments as ArchitecturalSegment[];
 const scheduled=scheduleGenesisSegments(segments);
 const byComponent=new Map<string,typeof scheduled>();
 for(const s of scheduled)for(const id of s.componentIds){const list=byComponent.get(id)||[];list.push(s);byComponent.set(id,list);}
 const components:FormationComponent[]=[];
 const clock={value:0};
 const matterUniforms=createMaterializationUniforms();
 const owned:Material[]=[];
 const records:{mesh:Mesh;original:Material|Material[];start:number;mono:Material;finish:Material;depth:Material|undefined;visible:boolean}[]=[];
 const lines=createGenesisRenderer(root);
 const lineBatches:{line:LineSegments;base:Float32Array;ids:string[]}[]=[];
 root.traverse(o=>{if(o instanceof LineSegments){const base=new Float32Array(o.geometry.getAttribute('color').array);const rgba=new Float32Array(base.length/3*4);for(let i=0;i<base.length/3;i++)rgba.set([base[i*3],base[i*3+1],base[i*3+2],1],i*4);o.geometry.setAttribute('color',new Float32BufferAttribute(rgba,4));lineBatches.push({line:o,base,ids:o.userData.segmentIds});}});
 function describe(id:string,box:Box3){
  const links=byComponent.get(id)||[];
  const group=links[0]?.group||'13-finishes';
  const traceStart=.5+(Math.min(...links.map(s=>s.startTime))-.5)*1.65;
  const size=box.getSize(new Vector3());
  const axis=/columns|walls|cladding|glass/.test(group)?1:size.y>size.x&&size.y>size.z?1:size.x>=size.z?0:2;
  const start=Math.max(Number.isFinite(traceStart)?traceStart+.38:8,group==='03-lower-structure'?3.2:0);
  const duration=Math.min(1.35,9.8-start);
  const c={id,group,segmentIds:links.map(s=>s.id),traceStart,start,duration,end:start+duration,axis,min:box.min.getComponent(axis),max:box.max.getComponent(axis)};
  components.push(c);return c;
 }
 function patch(material:Material,instanced:boolean,c:FormationComponent,base?:Material){
  material.onBeforeCompile=(shader,renderer)=>{
   base?.onBeforeCompile(shader,renderer);
   shader.uniforms.formationTime=clock;
   shader.uniforms.formationParams={value:[c.start,c.duration,c.min,c.max]};
   shader.uniforms.formationAxis={value:c.axis};
   const declarations=`uniform float formationTime; varying float vFormationCoordinate; varying vec4 vFormationParams;\n${instanced?'attribute vec4 formationData; attribute float formationDirection;':'uniform vec4 formationParams; uniform float formationAxis;'}`;
   shader.vertexShader=declarations+'\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nvec3 formationPosition=transformed;\n${instanced?'formationPosition=(instanceMatrix*vec4(transformed,1.0)).xyz; vFormationParams=formationData; float axis=formationDirection;':'vFormationParams=formationParams; float axis=formationAxis;'}\nvFormationCoordinate=axis<0.5?formationPosition.x:(axis<1.5?formationPosition.y:formationPosition.z);`);
   shader.fragmentShader='uniform float formationTime; varying float vFormationCoordinate; varying vec4 vFormationParams;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\nfloat formationP=clamp((formationTime-vFormationParams.x)/vFormationParams.y,0.0,1.0);\nif(formationP<=0.0 || (formationP<1.0 && vFormationCoordinate>mix(vFormationParams.z,vFormationParams.w,formationP))) discard;`);
   if(materialization&&base)patchMaterialization(shader,matterUniforms,base.name);
  };
  material.customProgramCacheKey=()=>`formation-v2-${instanced}-${base?.customProgramCacheKey()||'neutral'}-${materialization}`;
  owned.push(material);return material;
 }
 root.traverse(o=>{
  if(!(o instanceof Mesh))return;
  o.geometry.computeBoundingBox();
  let c:FormationComponent;
  if(o instanceof InstancedMesh){
   const data=new Float32Array(o.count*4),directions=new Float32Array(o.count);
   const matrix=new Matrix4();
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,matrix);
    c=describe(`${o.parent!.name}/${o.userData.instanceIds[i]}`,o.geometry.boundingBox!.clone().applyMatrix4(matrix));
    data.set([c.start,c.duration,c.min,c.max],i*4);directions[i]=c.axis;
   }
   o.geometry.setAttribute('formationData',new InstancedBufferAttribute(data,4));
   o.geometry.setAttribute('formationDirection',new InstancedBufferAttribute(directions,1));
   c=components[components.length-1];
  }else c=describe(o.parent!.userData.componentId,o.geometry.boundingBox!);
  const original=o.material;
  const base=Array.isArray(original)?original[0]:original;
  if(materialization)for(const entry of components.slice(o instanceof InstancedMesh?-o.count:-1)){entry.materialName=base.name;entry.materialStart=Math.max(5.6,entry.start+1);entry.materialDuration=2.4;entry.materialEnd=entry.materialStart+2.4;}
  const finish=patch(base.clone(),o instanceof InstancedMesh,c,base);
  const mono=optimized?finish:patch(new MeshStandardMaterial({color:'#b6b2a5',roughness:.82,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),o instanceof InstancedMesh,c);
  const depth=optimized&&!o.castShadow?o.customDepthMaterial:patch(new MeshDepthMaterial({depthPacking:RGBADepthPacking}),o instanceof InstancedMesh,c);
  const start=o instanceof InstancedMesh?Math.min(...components.slice(-o.count).map(entry=>entry.start)):c.start;
  records.push({mesh:o,start,original,mono,finish,depth:o.customDepthMaterial,visible:o.visible});
  o.customDepthMaterial=depth;o.visible=true;
 });
 const lookup=new Map(components.map(c=>[c.id,c]));
 const lineOwners=new Map(segments.map(s=>[s.id,s.componentIds.map(id=>lookup.get(id)).filter((c):c is FormationComponent=>!!c)]));
 const fadeEnds=new Map(segments.map(s=>[s.id,Math.max(...(lineOwners.get(s.id)||[]).map(c=>c.end))]));
 const byId=new Map(optimized?lines.segments.map(s=>[s.id,s]):[]);
 const selective=optimized?lineBatches.map(b=>selectiveLines(b.line,byId,fadeEnds)):[];
 if(optimized){
  lines.update(0,'cinematic',{primary:true,secondary:true,detail:true});
  for(const b of lineBatches){const material=b.line.material as Material;material.depthTest=true;material.depthWrite=false;}
 }
 function updateLines(time:number,visibility:GenesisVisibility,intensity:number){
  if(optimized){for(const apply of selective)apply(time,visibility,intensity);return;}
  lines.update(.5+(time-.5)/1.65,'cinematic',visibility);
   for(const b of lineBatches){
    b.line.visible=intensity>0;
    const material=b.line.material as Material;material.depthTest=true;material.depthWrite=false;
    const colors=b.line.geometry.getAttribute('color');
    b.ids.forEach((id,i)=>{
     const end=fadeEnds.get(id)??10;
     const fade=1-Math.max(0,Math.min(1,(time-end)/.5));
     colors.setW(i*2,fade*intensity);colors.setW(i*2+1,fade*intensity);
    });colors.needsUpdate=true;
   }
 }
 let lastRefined:boolean|undefined;
 let disposed=false;
 return {components,batchCount:lines.batchCount,materialCount:owned.length,updateLines,
  update(time:number,_representation:GenesisRepresentation,visibility:GenesisVisibility,finish=false,intensity=1,matter:MaterializationOptions=defaultMaterializationOptions){
   clock.value=materialization&&!matter.construction?10:Math.max(0,Math.min(formationDuration,time));
   matterUniforms.matterTime.value=time;matterUniforms.matterExperimental.value=+matter.experimental;matterUniforms.matterBoundary.value=matter.boundary;matterUniforms.matterSoftness.value=matter.softness;matterUniforms.matterDebug.value=+matter.mask;matterUniforms.matterEnabled.value=+matter.materials;
   updateLines(time,visibility,intensity);
   for(const r of records){
    if(optimized)r.mesh.visible=clock.value>r.start;
    if(optimized&&lastRefined===matter.experimental)continue;
    r.mesh.material=finish||materialization?r.finish:r.mono;
    if(matter.cinematic){const base=(Array.isArray(r.original)?r.original[0]:r.original) as MeshStandardMaterial;const surface=r.finish as MeshStandardMaterial;const refined=matter.experimental;surface.color.copy(base.color);surface.roughness=base.roughness;surface.envMapIntensity=base.envMapIntensity;surface.bumpScale=base.bumpScale;
     if(refined){if(base.name.includes('concrete')){surface.color.multiplyScalar(.62);surface.roughness=.92;surface.bumpScale=.004;}if(base.name.includes('wood')){surface.color.multiplyScalar(.9);surface.roughness=.7;surface.bumpScale=.005;}if(base.name.includes('glass')){surface.roughness=.055;surface.envMapIntensity=1.35;}}
    }
   }
   lastRefined=matter.experimental;
  },
  activeGroup(time:number){return components.find(c=>time>=c.start&&time<c.end)?.group||(time>=9.8?'Concluído':'Traçado');},
  dispose(){
   if(disposed)return;
   disposed=true;
   if(optimized){
    for(const b of lineBatches)(b.line.geometry.attributes.position as Float32BufferAttribute).clearUpdateRanges();
    for(const r of records)r.mesh.visible=r.visible;
   }
   lines.dispose();for(const r of records){r.mesh.material=r.original;r.mesh.customDepthMaterial=r.depth;if(r.mesh instanceof InstancedMesh)r.mesh.geometry.dispose();r.mesh.geometry.deleteAttribute('formationData');r.mesh.geometry.deleteAttribute('formationDirection');}owned.forEach(m=>m.dispose());}
 };
}
