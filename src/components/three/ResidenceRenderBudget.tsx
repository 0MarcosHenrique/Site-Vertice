import {useFrame,useThree} from '@react-three/fiber';
import {useEffect,useMemo,useRef,type RefObject} from 'react';
import {DirectionalLight,type Object3D} from 'three';
import {adaptiveResolution,profiles,resolution,type Quality} from '@/lib/three/residence-quality';

export interface RenderSettings {
  quality:Quality; adaptive:boolean; playing:boolean; optimized:boolean;
  dpr:number; loaded:boolean; prepared:()=>void; fail:(reason:string)=>void; changeDpr:(value:number)=>void;
}

export default function useRenderBudget({settings,clock,revision}:{
  settings:RenderSettings;clock:RefObject<number>;revision:unknown;
}){
  const {gl,scene,camera,invalidate,size}=useThree();
  const {loaded,prepared,fail,changeDpr:setDpr}=settings;
  const {quality,adaptive,playing,optimized}=settings;
  const profile=profiles[quality];
  const control=useMemo(()=>adaptiveResolution(quality,window.devicePixelRatio),[quality,adaptive,size.width]);
  const sun=useRef<DirectionalLight|null>(null);
  const settled=useRef(false);

  useEffect(()=>{
    const old=gl.transmissionResolutionScale;
    gl.transmissionResolutionScale=profile.transmission;
    setDpr(resolution(quality,window.devicePixelRatio));
    invalidate();
    return ()=>{gl.transmissionResolutionScale=old;};
  },[gl,setDpr,invalidate,quality,profile,control]);
  useEffect(()=>{if(!playing)control.reset();},[playing,control]);
  useEffect(()=>{
    const light=scene.getObjectByName('cinematic-study')?.children.find(o=>o instanceof DirectionalLight);
    if(!light)return;
    sun.current=light;
    const shadow=light.shadow;
    shadow.mapSize.setScalar(profile.shadow);
    shadow.needsUpdate=true;settled.current=false;invalidate();
    return ()=>{shadow.autoUpdate=true;sun.current=null;};
  },[scene,profile,optimized,revision,size.width,invalidate]);

  const prime=useRef(false);
  useEffect(()=>{
    if(!optimized||!loaded)return;
    let cancelled=false;
    // Compile color variants first. The first actual draw also needs the
    // depth and offscreen transmission variants which compileAsync skips.
    gl.compileAsync(scene,camera).then(()=>{
      if(!cancelled){prime.current=true;invalidate();}
    }).catch(error=>{
      if(!cancelled){console.error(error);fail('Falha ao preparar os programas gráficos.');}
    });
    return ()=>{cancelled=true;prime.current=false;};
  },[scene,gl,camera,loaded,optimized,invalidate,fail]);
  useFrame(()=>{
    const light=sun.current;
    if(light&&optimized){
      // All casters and the solar direction have settled by 12 s. A change of
      // composition, profile, viewport or an earlier seek invalidates the cache.
      const complete=clock.current>=12&&light.castShadow;
      light.shadow.autoUpdate=!complete;
      light.shadow.needsUpdate=!complete||!settled.current;
      settled.current=complete;
    }
    if(prime.current){
      prime.current=false;
      const hidden:Object3D[]=[];
      for(const branch of ['residence','architectural-environment','cinematic-study','visual-study']){
        scene.getObjectByName(branch)?.traverse(o=>{
          if(!o.visible&&!('isLight' in o)){hidden.push(o);o.visible=true;}
        });
      }
      try{
        // Same RAF, immediately followed by the real R3F frame and its clear.
        gl.render(scene,camera);
        settled.current=false;
        if(light)light.shadow.needsUpdate=true;
        prepared();
      }catch(error){
        console.error(error);fail('Erro na preparação da cena.');
      }finally{for(const object of hidden)object.visible=false;}
    }
    if(playing&&adaptive){
      const dpr=control.sample(performance.now());
      if(gl.getPixelRatio()!==dpr)setDpr(dpr);
    }
  });

}
