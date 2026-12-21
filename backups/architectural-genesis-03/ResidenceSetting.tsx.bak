import {useLayoutEffect,useRef} from 'react';
import {useThree} from '@react-three/fiber';
import {Group} from 'three';
import {createResidenceLandscape,disposeLandscape} from '@/lib/three/residence-landscape';
import {residenceLighting} from '@/lib/three/residence-presentation';
import type {StageId} from '@/lib/three/residence-stages';

function Sofa({position,rotation=0}:{position:[number,number,number];rotation?:number}){
  return <group position={position} rotation={[0,rotation,0]}>
    <mesh castShadow receiveShadow position={[0,.22,0]}><boxGeometry args={[1.6,.36,.72]}/><meshStandardMaterial color="#b1a58c" roughness={.95}/></mesh>
    <mesh castShadow position={[0,.54,-.31]}><boxGeometry args={[1.6,.38,.18]}/><meshStandardMaterial color="#b1a58c" roughness={.95}/></mesh>
    <mesh castShadow position={[0,.2,.95]}><boxGeometry args={[1.1,.12,.55]}/><meshStandardMaterial color="#655744" roughness={.65}/></mesh>
    <mesh position={[0,.035,.4]}><boxGeometry args={[2.05,.025,1.9]}/><meshStandardMaterial color="#9b907c" roughness={1}/></mesh>
  </group>;
}
export default function ResidenceSetting({visible,hiddenStages,isolated}:{visible:boolean;hiddenStages:StageId[];isolated:string}){
  const host=useRef<Group>(null!);const {invalidate}=useThree();
  useLayoutEffect(()=>{const scene=createResidenceLandscape();const parent=host.current;parent.add(scene);invalidate();return()=>{parent.remove(scene);disposeLandscape(scene);};},[invalidate]);
  const light=residenceLighting.interior;
  return <group visible={visible} name="presentation-setting">
    <group ref={host} dispose={null} visible={!isolated} onUpdate={group=>{
      const landscape=group.getObjectByName('residence-landscape');
      for(const child of landscape?.children||[])child.visible=!hiddenStages.includes(child.name as StageId);
    }}/>
    <group name="interior-suggestions" visible={!hiddenStages.includes('13-finishes')&&!isolated}>
      <Sofa position={[2.6,.6,-.45]}/><Sofa position={[5.3,.6,-2.2]}/>
      <Sofa position={[-3.7,4.55,-2.1]}/>
      <pointLight position={[2.6,2.65,.2]} {...light}/>
      <pointLight position={[5.3,2.7,-1.5]} {...light}/>
      {[2.6,5.3].map(x=><mesh key={x} position={[x,3.03,-.6]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[.7,.35]}/><meshStandardMaterial color="#ffdfb5" emissive="#ffd6a0" emissiveIntensity={1.3}/></mesh>)}
    </group>
    <group name="architectural-light-strips" visible={!hiddenStages.includes('13-finishes')&&!isolated}>
      <mesh position={[1,7.135,2.86]}><boxGeometry args={[8.6,.018,.025]}/><meshStandardMaterial color="#ffe1b2" emissive="#ffd5a0" emissiveIntensity={1.5}/></mesh>
      <mesh position={[5.3,7.135,.6]}><boxGeometry args={[.025,.018,4.52]}/><meshStandardMaterial color="#ffe1b2" emissive="#ffd5a0" emissiveIntensity={1.5}/></mesh>
    </group>
  </group>;
}
