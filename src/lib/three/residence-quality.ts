export const profiles={
  ultra:{label:'Ultra',max:1.5,min:1,shadow:2048,transmission:.5,density:1},
  high:{label:'High',max:1.25,min:.9,shadow:1536,transmission:.45,density:.9},
  balanced:{label:'Balanced',max:1,min:.75,shadow:1024,transmission:.35,density:.7},
  lite:{label:'Lite',max:.85,min:.6,shadow:512,transmission:.25,density:.45},
} as const;
export type Quality=keyof typeof profiles;
export type QualityChoice=Quality|'static';
export function resolution(profile:Quality,native:number){
  return Math.max(profiles[profile].min,Math.min(profiles[profile].max,native));
}

/** Consume only frames produced during active playback. A seek starts a new window. */
export function adaptiveResolution(profile:Quality,native:number){
  const max=resolution(profile,native),min=profiles[profile].min;
  let dpr=max,last=0,start=0,average=0,n=0,slow=0,fast=0,hold=0;
  const reset=()=>{last=start=n=average=slow=fast=0;};
  return {reset,sample(now:number){
    const dt=now-last;
    if(!last||dt<=0||dt>500){reset();start=last=now;return dpr;}
    last=now;
    average=n===0 ? dt : .9*average+.1*dt;
    n++;
    if(n<18||now-start<800)return dpr;
    slow=average>24?slow+1:0;
    fast=average<17.5?fast+1:0;
    n=0;start=now;
    if(now>=hold&&(slow>=2||fast>=4)){
      dpr=Math.max(min,Math.min(max,Math.round((dpr+(slow>=2?-.1:.05))*100)/100));
      hold=now+2000;slow=fast=0;
    }
    return dpr;
  }};
}
