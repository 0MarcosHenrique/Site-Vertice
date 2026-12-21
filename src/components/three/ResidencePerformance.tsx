import {useThree} from '@react-three/fiber';
import {useEffect,useRef,type RefObject} from 'react';
import type {Scene} from 'three';
import useRenderBudget,{type RenderSettings} from './ResidenceRenderBudget';

export interface FrameStats {
  ms:number|null; gpu:number|null; calls:number; triangles:number; lines:number;
  geometries:number; materials:number; textures:number; programs:number; dpr:number;
}
export interface PerformanceOptions extends RenderSettings {
  measuring:boolean;
  report:(frame:FrameStats)=>void;
}

/** Timer queries are sampled only with the development inspector open.
 * Never wait on a result, never request a frame to poll it. */
function timer(ctx:WebGL2RenderingContext){
  const ext=ctx.getExtension('EXT_disjoint_timer_query_webgl2');
  const pending:WebGLQuery[]=[];
  let active:WebGLQuery|null=null,ms:number|null=null,index=0;
  return {
    begin(){
      if(!ext||index++%8!==0)return;
      const lost=ctx.getParameter(ext.GPU_DISJOINT_EXT);
      if(lost)ms=null;
      while(pending.length&&(lost||ctx.getQueryParameter(pending[0],ctx.QUERY_RESULT_AVAILABLE))){
        const query=pending.shift()!;
        if(!lost)ms=ctx.getQueryParameter(query,ctx.QUERY_RESULT)/1e6;
        ctx.deleteQuery(query);
      }
      if(pending.length>=4||ctx.getQuery(ext.TIME_ELAPSED_EXT,ctx.CURRENT_QUERY))return;
      active=ctx.createQuery();
      if(active)ctx.beginQuery(ext.TIME_ELAPSED_EXT,active);
    },
    end(){
      if(active){ctx.endQuery(ext.TIME_ELAPSED_EXT);pending.push(active);active=null;}
      return ms;
    },
    dispose(){
      if(!ctx.isContextLost()){
        this.end();
        pending.forEach(q=>ctx.deleteQuery(q));
      }
      pending.length=0;
    }
  };
}

export default function ResidencePerformance({settings,clock,revision}:{
  settings:PerformanceOptions;clock:RefObject<number>;revision:unknown;
}){
  useRenderBudget({settings,clock,revision});
  const {gl,scene,invalidate}=useThree();
  const {measuring,report,optimized}=settings;
  const current=useRef(settings);current.current=settings;
  useEffect(()=>{
    if(!measuring)return;
    const gpu=timer(gl.getContext() as WebGL2RenderingContext);
    const before=scene.onBeforeRender,after=scene.onAfterRender;
    const materials=new Set();
    scene.traverse(o=>{
      if('material' in o)materials.add(o.material);
      if(o.customDepthMaterial)materials.add(o.customDepthMaterial);
    });
    let last=0,total=0,count=0,reported=0;
    const begin:Scene['onBeforeRender']=function(...args){
      before.apply(scene,args);gpu.begin();
    };
    const end:Scene['onAfterRender']=function(...args){
      const dt=gpu.end(),now=performance.now();
      after.apply(scene,args);
      const active=current.current.playing;
      if(active&&last&&now-last<500){total+=now-last;count++;}
      last=active?now:0;
      if(active&&now-reported<400&&clock.current<13)return;
      const {memory,render,programs}=gl.info;
      report({ms:count?total/count:null,gpu:dt,calls:render.calls,lines:render.lines,
        triangles:render.triangles,materials:materials.size,geometries:memory.geometries,
        textures:memory.textures,programs:programs?.length??0,dpr:gl.getPixelRatio()});
      total=count=0;reported=now;
    };
    scene.onBeforeRender=begin;scene.onAfterRender=end;invalidate();
    return ()=>{
      if(scene.onBeforeRender===begin)scene.onBeforeRender=before;
      if(scene.onAfterRender===end)scene.onAfterRender=after;
      gpu.dispose();
    };
  },[scene,gl,measuring,report,clock,invalidate,optimized]);
  return null;
}
