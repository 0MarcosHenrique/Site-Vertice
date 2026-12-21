import {useEffect,useState,type RefObject} from 'react';

export function useResidenceVisibility(stage:RefObject<HTMLDivElement|null>,watch:boolean){
  const [reduced,setReduced]=useState(false);
  const [visible,setVisible]=useState(true);
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const motion=()=>setReduced(media.matches);
    motion();media.addEventListener('change',motion);
    return ()=>media.removeEventListener('change',motion);
  },[]);
  useEffect(()=>{
    if(!watch||!stage.current){setVisible(true);return;}
    let inside=true;
    const update=()=>setVisible(!document.hidden&&inside);
    const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>{
      inside=entry.isIntersecting;update();
    });
    observer?.observe(stage.current);
    document.addEventListener('visibilitychange',update);update();
    return ()=>{observer?.disconnect();document.removeEventListener('visibilitychange',update);};
  },[watch,stage]);
  return {visible,reduced};
}
