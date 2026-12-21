import { useLayoutEffect, useRef, type Ref, useImperativeHandle } from 'react';
import { useThree } from '@react-three/fiber';
import { Group,InstancedMesh,LineSegments,Matrix4,type BufferAttribute } from 'three';
import type {ArchitecturalSegment} from '@/lib/three/residence-lines';
import { createResidenceObject, disposeResidence } from '@/lib/three/residence-geometry';
import type {StageId} from '@/lib/three/residence-stages';
export type VisualMode = 'solid' | 'wireframe' | 'combined' | 'genesis' | 'formation' | 'materialization' | 'cinematic' | 'environment' | 'choreography' | 'art' | 'performance';

export default function ResidenceModel({ mode, hiddenStages=[], isolated='', ref }: { mode: VisualMode; hiddenStages?:StageId[]; isolated?:string; ref?: Ref<Group> }) {
  const host = useRef<Group>(null!);
  const { invalidate } = useThree();
  useImperativeHandle(ref, () => host.current, []);
  useLayoutEffect(() => {
    const model = createResidenceObject(invalidate);
    const parent = host.current;
    parent.add(model);
    invalidate();
    return () => { parent.remove(model); disposeResidence(model); };
  }, [invalidate]);
  useLayoutEffect(() => {
    host.current.traverse(object => { if (object.userData.layer) object.visible = mode==='combined'||mode==='formation'||mode==='materialization'||mode==='cinematic'||mode==='environment'||mode==='choreography'||mode==='art'||mode==='performance'||object.userData.layer === mode || (mode==='genesis' && object.userData.layer==='wireframe'); });
    const root=host.current.getObjectByName('residence');
    if(root)root.userData.optimizeFormation=mode==='performance';
    const [selectedAssembly,selectedPart]=isolated.split('/');
    const catalog=new Map((root?.userData.segments as ArchitecturalSegment[]|undefined)?.map(s=>[s.id,s])||[]);
    for(const stage of root?.children||[]){stage.visible=!hiddenStages.includes(stage.name as StageId);
      for(const assembly of stage.children){
        assembly.visible=!isolated||assembly.name===selectedAssembly;
        for(const child of assembly.children){
          if(child instanceof InstancedMesh){
            (child.userData.instanceIds as string[]).forEach((id,i)=>child.setMatrixAt(i,!selectedPart||id===selectedPart?child.userData.originalMatrices[i]:new Matrix4().makeScale(0,0,0)));
            child.instanceMatrix.needsUpdate=true;child.computeBoundingSphere();
          }else if(child instanceof LineSegments){
            const position=child.geometry.attributes.position as BufferAttribute;
            (child.userData.segmentIds as string[]).forEach((id,i)=>{
              const segment=catalog.get(id)!;
              const end=!selectedPart||segment.componentIds.includes(isolated)?segment.end:segment.start;
              position.setXYZ(i*2+1,end[0]-assembly.position.x,end[1]-assembly.position.y,end[2]-assembly.position.z);
            });position.needsUpdate=true;child.geometry.computeBoundingSphere();
          }else if(child.userData.componentId)child.visible=!selectedPart||child.name===selectedPart;
        }
      }
    }
    invalidate();
  }, [mode, hiddenStages, isolated, invalidate]);
  // Resources attached imperatively above belong to this component's effect.
  return <group ref={host} name="residence-study" dispose={null} />;
}
