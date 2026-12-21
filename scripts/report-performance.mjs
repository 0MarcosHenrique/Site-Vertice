import {readFile,writeFile} from 'node:fs/promises';
const dir='qa/performance-engineering/';
const read=async file=>JSON.parse(await readFile(dir+file+'.json'));
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const percentile=(a,q)=>a.slice().sort((a,b)=>a-b)[Math.ceil(q*a.length)-1];
const round=x=>Math.round(x*10000)/10000;
const stats=a=>({mean:round(mean(a)),median:round(percentile(a,.5)),p95:round(percentile(a,.95)),p99:round(percentile(a,.99)),max:round(Math.max(...a))});
function load(s){
 const total=k=>s.network.reduce((sum,n)=>sum+n[k],0);
 return {openToButton:round(s.ready-s.open),firstIndexedDraw:round(s.firstDraw-s.open),programs:s.programs,shaders:s.shaders,networkCount:s.network.length,transferSize:total('transferSize'),encoded:total('encodedBodySize'),decoded:total('decodedBodySize'),hdr:s.network.find(n=>n.name.endsWith('hdr')),tasks:s.tasks};
}
function playback(r){
 const frames=r.frames;
 const dt=frames.slice(1).map((f,i)=>f.t-frames[i].t);
 const heavy=dt.flatMap((ms,i)=>ms>50?[[round(frames[i+1].time),round(ms)]]:[]);
 return {fps:round(r.fps),duration:round(r.duration),intervalMs:stats(dt),submissionMs:stats(frames.map(f=>f.end-f.t)),
  calls:stats(frames.map(f=>f.calls)),triangles:stats(frames.map(f=>f.triangles)),lines:stats(frames.map(f=>f.lines)),
  programs:[frames[0].programs,frames.at(-1).programs],longTasks:r.tasks.length,heavy,
  heap:stats(frames.map(f=>f.heap)),final:frames.at(-1)};
}
function simplify(x){
 return {cold:load(x.cold),warm:load(x.warm),inventory:x.inventory,results:x.results.map(s=>({
  art:s.id,quality:s.quality,play:s.runs.map(playback),idle:s.idle.length,seeks:s.seeks.map(m=>({
   time:m.frames[0]?.time,calls:m.frames.map(f=>f.calls),triangles:m.frames.map(f=>f.triangles),bytes:m.bytes,uploads:m.uploads,
   passes:Object.fromEntries(['shadow','transmission','main'].map(k=>[k,Object.entries(m.groups).reduce((s,[key,v])=>s+(key.startsWith(k)?v.calls:0),0)]))
  }))
 }))};
}
const summary={};
for(const tag of ['before','optimized','profiles']){
 try{
 const x=await read(tag+'/'+(tag==='profiles'?'profiles':'all'));
 summary[tag]=simplify(x);
 for(const r of summary[tag].results)console.log(tag,r.art,r.quality,r.play.map(p=>[p.fps,p.intervalMs.median,p.intervalMs.p95,p.intervalMs.p99,p.heavy.length,p.calls.mean,p.submissionMs.mean,p.longTasks]),r.idle);
 console.log('load',...[summary[tag].cold,summary[tag].warm].map(({tasks,hdr,...s})=>[s.openToButton,s.firstIndexedDraw,s.programs,s.shaders,s.transferSize,s.decoded,hdr.duration]));
 }catch(e){console.error(tag,e.message);if(!process.argv.includes('--partial'))throw e;}
}
for(const tag of ['before','stage3','prime']){
 const run=(await read(tag+'/gpu')).results[0].runs[0];
 const ms=run.gpu.map(g=>g.ms);
 summary[tag+'Gpu']={samples:ms.length,stats:stats(ms),phases:[0,2,5.6,9.4,12].map((t,i)=>stats(run.gpu.filter(g=>g.time>=t&&g.time<([2,5.6,9.4,12,14][i])).map(g=>g.ms))),run:playback(run)};
 console.log(tag,ms.length,stats(ms));
}
for(const tag of ['before','stage1','stage2','optimized']){
 try{
  const {averages,prepare,chunks,info}=await read(tag+'/technical');
  summary[tag+'Cpu']={info,prepare,averages:Object.fromEntries(Object.entries(averages).map(([k,a])=>[k,mean(a)])),chunks};
 }catch(e){if(!process.argv.includes('--partial'))throw e;}
}
if(!process.argv.includes('--partial'))await writeFile(dir+'summary.json',JSON.stringify(summary,null,2));
