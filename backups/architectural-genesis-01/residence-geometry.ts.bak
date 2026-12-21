import {BoxGeometry,BufferGeometry,Float32BufferAttribute,Group,InstancedMesh,LineBasicMaterial,LineSegments,Matrix4,Mesh,Vector3,Euler,Quaternion,type Material} from 'three';
import {createResidenceAssemblies,type BoxPart} from './residence-architecture.ts';
import {createPartGeometry} from './residence-primitives.ts';
import {constructionStages,stageFor,type StageId} from './residence-stages.ts';
import {buildArchitecturalSegments,type EdgeSource,type ArchitecturalSegment} from './residence-lines.ts';
export {createPartGeometry} from './residence-primitives.ts';
import { createResidenceMaterials } from './residence-materials.ts';

function matrixFor(part:BoxPart){return new Matrix4().compose(new Vector3(...part.position),new Quaternion().setFromEuler(new Euler(...(part.rotation??[0,0,0]))),new Vector3(...part.size));}
export type ResidenceGraph={root:Group;segments:ArchitecturalSegment[]};
export function createResidenceGraph(invalidate?:()=>void):ResidenceGraph{
 const root=new Group();root.name='residence';const finishes=createResidenceMaterials(invalidate);root.userData.disposeTextures=finishes.disposeTextures;
 root.userData.ownedMaterials=new Set<Material>(finishes.palette);
 const stages=new Map<StageId,Group>();for(const [id,label] of constructionStages){const group=new Group();group.name=id;group.userData.label=label;stages.set(id,group);root.add(group);}
 const sources:EdgeSource[]=[],unit=new BoxGeometry();
 for(const assembly of createResidenceAssemblies())for(const part of assembly.parts){
  const stageId=stageFor(assembly,part),stage=stages.get(stageId)!;
  let group=stage.getObjectByName(assembly.id) as Group|undefined;
  if(!group){group=new Group();group.name=assembly.id;group.position.set(...assembly.pivot);group.userData={category:assembly.category,inferred:!!assembly.inferred};stage.add(group);}
  if(assembly.repeated){
   let batch=group.getObjectByName('instances') as InstancedMesh|undefined;
   if(!batch){batch=new InstancedMesh(new BoxGeometry(),finishes.forAssembly(assembly),assembly.parts.length);batch.name='instances';batch.userData={layer:'solid',instanceIds:assembly.parts.map(p=>p.id),originalMatrices:[]};batch.castShadow=!assembly.glass;batch.receiveShadow=!assembly.glass;group.add(batch);}
   batch.setMatrixAt(assembly.parts.indexOf(part),matrixFor(part));batch.instanceMatrix.needsUpdate=true;
   batch.userData.originalMatrices[assembly.parts.indexOf(part)]=matrixFor(part);
   sources.push({id:assembly.id+'/'+part.id,group:stageId,geometry:unit,matrix:new Matrix4().makeTranslation(...assembly.pivot).multiply(matrixFor(part))});
   continue;
  }
  const component=new Group();component.name=part.id;component.position.set(...part.position);component.rotation.set(...(part.rotation??[0,0,0]));component.userData.componentId=assembly.id+'/'+part.id;group.add(component);
  const geometry=createPartGeometry(part),mesh=new Mesh(geometry,finishes.forAssembly(assembly));mesh.name='surface';mesh.userData.layer='solid';mesh.castShadow=!assembly.glass;mesh.receiveShadow=!assembly.glass;component.add(mesh);
  sources.push({id:component.userData.componentId,group:stageId,geometry,matrix:
    new Matrix4().makeTranslation(...assembly.pivot)
      .multiply(new Matrix4().makeTranslation(...part.position))
      .multiply(new Matrix4().makeRotationFromEuler(new Euler(...(part.rotation??[0,0,0]))))});
 }
 const segments=buildArchitecturalSegments(sources);
 unit.dispose();root.userData.segments=segments;
 const lineMaterial=new LineBasicMaterial({color:'#e5e1d4',transparent:true,opacity:.88,depthTest:false});
 for(const [stageId,stage] of stages){
  const owned=segments.filter(s=>s.group===stageId);
  const byAssembly=Object.groupBy(owned,s=>s.componentId.split('/')[0]);
  for(const [assemblyId,lines] of Object.entries(byAssembly)){
   if(!lines?.length)continue;
   const group=stage.getObjectByName(assemblyId) as Group;
   const positions=new Float32Array(lines.length*6);
   lines.forEach((segment,i)=>positions.set([...segment.start.map((v,j)=>v-group.position.getComponent(j)),...segment.end.map((v,j)=>v-group.position.getComponent(j))],i*6));
   const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
   const wire=new LineSegments(geometry,lineMaterial);wire.name='architectural-lines';wire.renderOrder=10;wire.userData={layer:'wireframe',segmentIds:lines.map(s=>s.id)};group.add(wire);
  }
 }
 return {root,segments};
}
export function createResidenceObject(invalidate?:()=>void){return createResidenceGraph(invalidate).root;}
/** Update one segment without allocating or rebuilding the line geometry. */
export function setArchitecturalSegmentProgress(root:Group,id:string,progress:number){
 const segment=(root.userData.segments as ArchitecturalSegment[]|undefined)?.find(s=>s.id===id);if(!segment)return false;
 const stage=root.getObjectByName(segment.group),assembly=stage?.getObjectByName(segment.componentId.split('/')[0]) as Group|undefined;
 const wire=assembly?.getObjectByName('architectural-lines') as LineSegments|undefined;if(!wire||!assembly)return false;
 const index=(wire.userData.segmentIds as string[]).indexOf(id);if(index<0)return false;
 const position=wire.geometry.attributes.position as Float32BufferAttribute,p=Math.max(0,Math.min(1,progress));
 position.setXYZ(index*2+1,...segment.start.map((value,i)=>value+(segment.end[i]-value)*p-assembly.position.getComponent(i)) as [number,number,number]);
 position.needsUpdate=true;wire.geometry.computeBoundingSphere();return true;
}
/** Individual instance control without splitting a repeated assembly into draw calls. */
export function setArchitecturalComponentVisible(root:Group,componentId:string,visible:boolean,includeLines=true){
 const [assemblyId,partId]=componentId.split('/');
 const assembly=root.children.flatMap(stage=>stage.children).find(group=>group.name===assemblyId&&
   (group.getObjectByName(partId)||(group.getObjectByName('instances') as InstancedMesh|undefined)?.userData.instanceIds?.includes(partId)));
 if(!assembly)return false;
 const part=assembly.getObjectByName(partId);
 if(part)part.visible=visible;
 else {
  const batch=assembly.getObjectByName('instances') as InstancedMesh;
  const index=(batch.userData.instanceIds as string[]).indexOf(partId);
  batch.setMatrixAt(index,visible?batch.userData.originalMatrices[index]:new Matrix4().makeScale(0,0,0));batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();
 }
 if(includeLines)for(const segment of root.userData.segments as ArchitecturalSegment[])
  if(segment.componentIds.includes(componentId))setArchitecturalSegmentProgress(root,segment.id,visible?1:0);
 return true;
}
/** Override one construction stage without changing shared default finishes elsewhere. */
export function setArchitecturalStageMaterial(root:Group,stageId:StageId,material:Material|null){
 const stage=root.getObjectByName(stageId);if(!stage)return false;
 stage.traverse(object=>{
  if(!(object instanceof Mesh))return;
  object.userData.originalMaterial??=object.material;
  object.material=material??object.userData.originalMaterial;
 });
 if(material)(root.userData.ownedMaterials as Set<Material>).add(material);
 return true;
}
export function disposeResidence(root: Group) {
  const geometries = new Set<BufferGeometry>(), materials = new Set<Material>();
  root.traverse(object => {
    if (object instanceof Mesh || object instanceof LineSegments) {
      geometries.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
      if(object instanceof InstancedMesh)object.dispose();

    }
  });
  root.userData.disposeTextures?.();
  for(const material of (root.userData.ownedMaterials as Set<Material>|undefined)||[])materials.add(material);
  geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); root.clear();
}
