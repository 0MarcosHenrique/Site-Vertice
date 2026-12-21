import {useLayoutEffect,useMemo,useRef,type ComponentRef,type RefObject} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {PerspectiveCamera} from 'three';
import {createCameraChoreography,type ChoreographyOptions} from '@/lib/three/residence-choreography';
import {fitResidenceView} from '@/lib/three/residence-camera';
import type {ResidenceView} from '@/lib/three/residence-views';

declare global {interface Window {__verticeCameraQA?:()=>{position:number[];quaternion:number[];target:number[];fov:number;aspect:number;projectionScale:number;time:number;control:string;reducedMotion:boolean};}}

export default function ResidenceCameraChoreography({clock,options,view,preset,restore}:{clock:RefObject<number>;options:ChoreographyOptions;view:number;preset:ResidenceView;restore:number}){
  const {camera:baseCamera,size,gl,invalidate}=useThree(),camera=baseCamera as PerspectiveCamera;
  const sampler=useMemo(()=>createCameraChoreography(),[]);
  const controls=useRef<ComponentRef<typeof OrbitControls>>(null);
  const reduced=useRef(false),previousView=useRef(view),previousOptions=useRef(options),previousRestore=useRef(restore);
  const currentOptions=useRef(options);currentOptions.current=options;
  function apply(){
    const state=sampler.sample(clock.current,size.width/size.height,currentOptions.current,reduced.current);
    camera.position.copy(state.position);camera.quaternion.copy(state.quaternion);
    if(camera.fov!==state.fov){camera.fov=state.fov;camera.updateProjectionMatrix();}
    controls.current?.target.copy(state.target);camera.updateMatrixWorld();
  }
  useLayoutEffect(()=>{
    const saved={position:camera.position.clone(),quaternion:camera.quaternion.clone(),fov:camera.fov};
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');reduced.current=media.matches;
    const change=()=>{reduced.current=media.matches;invalidate();};media.addEventListener('change',change);
    apply();invalidate();
    // Read-only development probe: allocates only when explicitly requested by QA.
    const inspect=()=>({position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),target:controls.current?.target.toArray()??[],fov:camera.fov,aspect:camera.aspect,projectionScale:camera.projectionMatrix.elements[5],time:clock.current,control:currentOptions.current.control,reducedMotion:reduced.current});
    if(import.meta.env.DEV)window.__verticeCameraQA=inspect;
    return()=>{
      media.removeEventListener('change',change);
      if(window.__verticeCameraQA===inspect)delete window.__verticeCameraQA;
      camera.position.copy(saved.position);camera.quaternion.copy(saved.quaternion);camera.fov=saved.fov;camera.updateProjectionMatrix();invalidate();
    };
  },[camera,gl,invalidate]);
  useLayoutEffect(()=>{
    const changedView=previousView.current!==view;
    const changedConfig=previousOptions.current.preset!==options.preset||previousOptions.current.orientation!==options.orientation||previousOptions.current.intensity!==options.intensity;
    if(changedView&&options.control==='free'){
      const fit=fitResidenceView(preset,size.width/size.height);camera.position.set(...fit.position);camera.fov=23;camera.updateProjectionMatrix();
      controls.current?.target.set(...fit.target);controls.current?.update();
    }else if(options.control==='cinematic'||changedConfig||previousRestore.current!==restore)apply();
    // Entering fixed/free alone preserves the current pose; only one system writes it.
    previousView.current=view;previousOptions.current=options;previousRestore.current=restore;invalidate();
  },[options,view,preset,restore,size.width,size.height,invalidate]);
  useFrame(()=>{if(currentOptions.current.control==='cinematic')apply();},-.5);
  return <OrbitControls ref={controls} makeDefault enabled={options.control==='free'} enableDamping={false} enablePan={false}
    minDistance={10} maxDistance={180} minPolarAngle={.35} maxPolarAngle={Math.PI/2+.1}/>;
}
