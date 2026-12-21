import {EdgesGeometry,Vector3,Matrix4} from 'three';
import type {BufferGeometry} from 'three';
import type {StageId} from './residence-stages';
export interface EdgeSource {id:string;group:StageId;geometry:BufferGeometry;matrix:Matrix4;}
export interface ArchitecturalSegment {
  id:string;group:StageId;start:[number,number,number];end:[number,number,number];length:number;order:number;
  componentId:string;componentIds:string[];
}
const epsilon=1e-5;
const key=(v:Vector3)=>v.toArray().map(n=>Math.round(n/epsilon)).join(',');
/** Collinear interval partition removes duplicates AND partial overlaps across components.
 * Coordinates use the residence root, not camera or world coordinates. */
export function buildArchitecturalSegments(sources:EdgeSource[]):ArchitecturalSegment[]{
  type Interval={lo:number;hi:number;source:EdgeSource};
  const buckets=new Map<string,{direction:Vector3;origin:Vector3;intervals:Interval[]}>();
  for(const source of sources){
    const edges=new EdgesGeometry(source.geometry,30),p=edges.attributes.position;
    for(let i=0;i<p.count;i+=2){
      const a=new Vector3().fromBufferAttribute(p,i).applyMatrix4(source.matrix),b=new Vector3().fromBufferAttribute(p,i+1).applyMatrix4(source.matrix);
      const d=b.clone().sub(a);if(d.length()<epsilon)continue;d.normalize();
      const first=d.toArray().find(n=>Math.abs(n)>epsilon)!;if(first<0)d.negate();
      const origin=a.clone().addScaledVector(d,-a.dot(d));const bucketKey=key(d)+'/'+key(origin);
      let bucket=buckets.get(bucketKey);if(!bucket){bucket={direction:d,origin,intervals:[]};buckets.set(bucketKey,bucket);}
      const t1=a.dot(bucket.direction),t2=b.dot(bucket.direction);
      bucket.intervals.push({lo:Math.min(t1,t2),hi:Math.max(t1,t2),source});
    }edges.dispose();
  }
  const result:ArchitecturalSegment[]=[];
  for(const bucket of buckets.values()){
    const points=[...new Set(bucket.intervals.flatMap(i=>[Math.round(i.lo/epsilon),Math.round(i.hi/epsilon)]))].sort((a,b)=>a-b).map(n=>n*epsilon);
    for(let i=0;i<points.length-1;i++){
      const lo=points[i],hi=points[i+1];if(hi-lo<epsilon*.5)continue;
      const mid=(lo+hi)/2;
      const owners=bucket.intervals.filter(x=>x.lo-epsilon<=mid&&x.hi+epsilon>=mid).map(x=>x.source).sort((a,b)=>a.group.localeCompare(b.group)||a.id.localeCompare(b.id));
      if(!owners.length)continue;
      const a=bucket.origin.clone().addScaledVector(bucket.direction,lo),b=bucket.origin.clone().addScaledVector(bucket.direction,hi);
      result.push({id:'',group:owners[0].group,start:a.toArray(),end:b.toArray(),length:hi-lo,order:0,componentId:owners[0].id,componentIds:[...new Set(owners.map(o=>o.id))]});
    }
  }
  result.sort((a,b)=>a.group.localeCompare(b.group)||a.start[1]-b.start[1]||a.componentId.localeCompare(b.componentId)||a.start[0]-b.start[0]||a.start[2]-b.start[2]);
  result.forEach((s,i)=>{s.order=i;s.id=`line-${String(i+1).padStart(5,'0')}`;});return result;
}
