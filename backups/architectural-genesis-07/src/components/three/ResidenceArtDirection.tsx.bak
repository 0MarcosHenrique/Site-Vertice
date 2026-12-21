import {useEffect,useRef,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {createArtDirection} from '@/lib/three/residence-art';
import type {Direction} from '@/lib/three/residence-art-presets';
import type {CinematicOptions} from '@/lib/three/residence-cinematic';

export default function ResidenceArtDirection({clock,direction,light}:{
  clock:RefObject<number>;direction:Direction;light:CinematicOptions;
}){
  const {scene,invalidate}=useThree();
  const current=useRef<ReturnType<typeof createArtDirection>|null>(null);
  useEffect(()=>{
    const art=createArtDirection(scene);
    current.current=art;
    invalidate();
    return ()=>{current.current=null;art.dispose();};
  },[scene,invalidate]);
  useEffect(()=>invalidate(),[direction,light,invalidate]);
  useFrame(()=>current.current?.update(clock.current,direction,light));
  return null;
}
