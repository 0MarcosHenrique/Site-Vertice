import type {BufferAttribute,LineSegments} from 'three';
import {segmentProgress,type GenesisSegment,type GenesisVisibility} from './residence-genesis.ts';

/** CPU path uses the same double-precision endpoints as Genesis. One contiguous
 * dirty span per attribute keeps sparse changes from causing hundreds of calls. */
export function selectiveLines(wire:LineSegments, lookup:Map<string,GenesisSegment>, ends:Map<string,number>){
  const positions=wire.geometry.getAttribute('position') as BufferAttribute;
  const colors=wire.geometry.getAttribute('color') as BufferAttribute;
  const entries=(wire.userData.segmentIds as string[]).flatMap((id,i)=>{
    const segment=lookup.get(id)!;
    return segment.included?[{segment,i,end:ends.get(id)??10}]:[];
  });
  const start=Math.min(...entries.map(e=>e.segment.startTime));
  const stop=Math.max(...entries.map(e=>e.end))+.5;
  const pivot=wire.parent!.position;
  function dirty(attr:BufferAttribute,min:number,max:number){
    if(max<min)return;
    // A second tick may precede the next draw. Keep pending writes until upload.
    for(const r of attr.updateRanges){min=Math.min(min,r.start);max=Math.max(max,r.start+r.count-1);}
    attr.clearUpdateRanges();attr.addUpdateRange(min,max-min+1);attr.needsUpdate=true;
  }
  return (time:number,visible:GenesisVisibility,intensity:number)=>{
    const local=Math.min(5,Math.max(0,.5+(time-.5)/1.65));
    wire.visible=false;
    if(local<=start||time>=stop||intensity<=0)return;
    let posMin=Infinity,posMax=-1,colorMin=Infinity,colorMax=-1;
    for(const {segment:s,i,end} of entries){
      const p=visible[s.category]?segmentProgress(s,local):0;
      const alpha=Math.fround((1-Math.max(0,Math.min(1,(time-end)/.5)))*intensity);
      if(p>0&&alpha>0)wire.visible=true;
      const idx=i*2+1;
      if(colors.getW(idx)!==alpha){
        colors.setW(idx-1,alpha);colors.setW(idx,alpha);
        colorMin=Math.min(colorMin,i*8+3);colorMax=i*8+7;
      }
      for(let j=0;j<3;j++){
        const x=Math.fround(s.start[j]+(s.end[j]-s.start[j])*p-pivot.getComponent(j));
        if(positions.getComponent(idx,j)===x)continue;
        positions.setComponent(idx,j,x);
        const offset=idx*3+j;
        posMin=Math.min(posMin,offset);posMax=offset;
      }
    }
    dirty(positions,posMin,posMax);dirty(colors,colorMin,colorMax);
  };
}
