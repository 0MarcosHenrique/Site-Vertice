import {useEffect,useRef,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {PMREMGenerator} from 'three';
import {createCinematicRig,type CinematicOptions} from '@/lib/three/residence-cinematic';
export default function ResidenceCinematic({clock,options}:{clock:RefObject<number>;options:CinematicOptions}){
 const {scene,gl,camera,invalidate}=useThree();const rig=useRef<ReturnType<typeof createCinematicRig>|null>(null);
 useEffect(()=>{const mounted=createCinematicRig(scene,gl);rig.current=mounted;let disposed=false;let target:ReturnType<PMREMGenerator['fromEquirectangular']>|undefined;
  new HDRLoader().load('/environments/evening_museum_courtyard_1k.hdr',source=>{if(disposed){source.dispose();return;}const pmrem=new PMREMGenerator(gl);target=pmrem.fromEquirectangular(source);scene.environment=target.texture;source.dispose();pmrem.dispose();invalidate();},undefined,()=>{console.warn('HDRI indisponível; ambiente procedural preservado.');invalidate();});
  return()=>{disposed=true;mounted.dispose();target?.dispose();rig.current=null;};
 },[scene,gl,invalidate]);
 useEffect(()=>{invalidate();},[options,invalidate]);
 useFrame(()=>rig.current?.update(clock.current,options,camera.position.length()));
 return null;
}
