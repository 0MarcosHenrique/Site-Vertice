import {Euler, Matrix4, Quaternion, Vector3} from 'three';
import {createResidenceAssemblies} from './residence-architecture.ts';

export const cameraPresets = {
  monumental: {label:'Monumental', angle:28, orbit:1.5, dolly:.035, lift:.08},
  orbit: {label:'Architectural Orbit', angle:31, orbit:12, dolly:.04, lift:.12},
  reveal: {label:'Cinematic Reveal', angle:27, orbit:8, dolly:.16, lift:.3},
} as const;
export interface ChoreographyOptions {
  preset:keyof typeof cameraPresets;
  orientation:'right'|'left';
  intensity:number;
  control:'cinematic'|'fixed'|'free';
}
export const defaultChoreographyOptions:ChoreographyOptions={preset:'monumental',orientation:'right',intensity:1,control:'cinematic'};
export const cameraEase=(a:number,b:number,t:number)=>{
  const p=Math.max(0,Math.min(1,(t-a)/(b-a)));return p*p*p*(p*(p*6-15)+10);
};

/** Fit the real house and entrance. The distant tip of the path is intentionally foreground. */
export function choreographyFramePoints(){
  const points:number[]=[],v=new Vector3();
  for(const a of createResidenceAssemblies())for(const p of a.parts){
    if(a.category==='access'&&a.pivot[2]+p.position[2]>9.3)continue;
    const rotation=new Euler(...(p.rotation??[0,0,0]));
    for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5]){
      v.set(x*p.size[0],y*p.size[1],z*p.size[2]).applyEuler(rotation);
      points.push(v.x+p.position[0]+a.pivot[0],v.y+p.position[1]+a.pivot[1],v.z+p.position[2]+a.pivot[2]);
    }
  }
  return new Float32Array(points);
}

/** Reusable sampler. All vectors and matrices are allocated once, not per frame. */
export function createCameraChoreography(){
  const points=choreographyFramePoints(),up=new Vector3(0,1,0),matrix=new Matrix4();
  const state={position:new Vector3(),target:new Vector3(),quaternion:new Quaternion(),fov:28,distance:0,angle:0};
  let lastAspect=0,lastPreset='',lastOrientation='',lastIntensity=-1;
  let distance=30,aspect=1,fov=28,intensity=1,side=1;
  let settings:typeof cameraPresets[keyof typeof cameraPresets]=cameraPresets.monumental;
  const elevation=.012;
  function progress(t:number){
    return lastPreset==='reveal'?.25*cameraEase(2,5,t)+.55*cameraEase(4,8.8,t)+.2*cameraEase(8,11.4,t):cameraEase(2,lastPreset==='orbit'?11:11.2,t);
  }
  function pose(t:number){
    const remaining=(1-progress(t))*intensity;
    const angle=side*(settings.angle-settings.orbit*remaining)*Math.PI/180;
    state.target.set(side*.25,4.1+settings.lift*remaining,1.1);
    state.angle=angle;return 1+settings.dolly*remaining;
  }
  function requiredDistance(angle:number){
    const sy=Math.sin(angle),cy=Math.cos(angle),sp=Math.sin(elevation),cp=Math.cos(elevation);
    const tanV=Math.tan(fov*Math.PI/360)*.9,tanH=tanV*aspect;
    let result=10;
    for(let i=0;i<points.length;i+=3){
      const x=points[i]-state.target.x,y=points[i+1]-state.target.y,z=points[i+2]-state.target.z;
      const depth=x*sy*cp+y*sp+z*cy*cp;
      const horizontal=x*cy-z*sy,vertical=-x*sy*sp+y*cp-z*cy*sp;
      result=Math.max(result,depth+Math.abs(horizontal)/tanH,depth+Math.abs(vertical)/tanV);
    }
    return result;
  }
  return {
    state,points,
    sample(time:number,viewportAspect:number,options:ChoreographyOptions,reducedMotion=false){
      const safeAspect=Math.max(.2,viewportAspect),safeIntensity=Math.max(0,Math.min(1.5,options.intensity));
      if(lastAspect!==safeAspect||lastPreset!==options.preset||lastOrientation!==options.orientation||lastIntensity!==safeIntensity){
        lastAspect=aspect=safeAspect;lastPreset=options.preset;lastOrientation=options.orientation;lastIntensity=intensity=safeIntensity;
        settings=cameraPresets[options.preset];side=options.orientation==='right'?1:-1;
        fov=28+18*(1-cameraEase(.7,1.65,aspect));
        distance=10;
        // A single conservative distance envelope avoids pumping when different corners dominate the fit.
        for(let t=0;t<=13;t+=.5){const factor=pose(t);distance=Math.max(distance,requiredDistance(state.angle)/factor);}
        distance*=1.015;
      }
      const factor=pose(reducedMotion?13:Math.max(0,Math.min(13,time))),d=distance*factor;
      state.position.set(Math.sin(state.angle)*Math.cos(elevation)*d,Math.sin(elevation)*d,Math.cos(state.angle)*Math.cos(elevation)*d).add(state.target);
      matrix.lookAt(state.position,state.target,up);state.quaternion.setFromRotationMatrix(matrix);
      state.fov=fov;state.distance=d;
      return state;
    },
  };
}
