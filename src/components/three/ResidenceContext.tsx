import { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { DefaultLoadingManager } from 'three';

interface Lifecycle {
  onFailure:(reason:string)=>void;
  onReady?:()=>void;
}
export default function ContextLifecycle({onFailure,onReady}:Lifecycle){
  const {gl,invalidate}=useThree();
  useLayoutEffect(()=>{
    const canvas=gl.domElement,manager=DefaultLoadingManager;
    const previousError=manager.onError,previousLoaded=manager.onLoad,shader=gl.debug.onShaderError;
    const lost=(e:Event)=>{e.preventDefault();onFailure('Contexto gráfico interrompido.');};
    const restored=()=>onFailure('Contexto restaurado. Retome a cena quando quiser.');
    const failed=(url:string)=>{
      previousError?.(url);
      if(url.includes('/textures/residence/')||url.includes('/environments/'))onFailure('Falha ao carregar texturas ou iluminação.');
    };
    const loaded=()=>{previousLoaded?.();onReady?.();invalidate();};
    const compilation:NonNullable<typeof shader>=(ctx,program,vertex,fragment)=>{
      console.error('Falha de shader',ctx.getProgramInfoLog(program),ctx.getShaderInfoLog(vertex),ctx.getShaderInfoLog(fragment));
      shader?.(ctx,program,vertex,fragment);
      onFailure('Falha na preparação dos materiais.');
    };
    manager.onError=failed;manager.onLoad=loaded;gl.debug.onShaderError=compilation;
    canvas.addEventListener('webglcontextlost',lost);
    canvas.addEventListener('webglcontextrestored',restored);
    return ()=>{
      canvas.removeEventListener('webglcontextlost',lost);
      canvas.removeEventListener('webglcontextrestored',restored);
      if(gl.debug.onShaderError===compilation)gl.debug.onShaderError=shader;
      if(manager.onError===failed)manager.onError=previousError;
      if(manager.onLoad===loaded)manager.onLoad=previousLoaded;
    };
  },[gl,invalidate,onFailure,onReady]);
  return null;
}
