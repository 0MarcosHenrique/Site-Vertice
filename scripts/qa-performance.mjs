import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {cpus,platform,release} from 'node:os';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const [tag='optimized',plan='all']=process.argv.slice(2);
const root='qa/performance-engineering/'+tag;
await mkdir(root,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const base=tag==='before'||tag==='baseline';
const report={browser:browser.version(),os:[platform(),release()],cpu:cpus()[0].model,errors:[],results:[]};
const save=()=>writeFile(root+'/'+plan+'.json',JSON.stringify(report,null,2));
const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1});
page.on('pageerror',e=>report.errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,1200));});
const button=name=>page.getByRole('button',{name,exact:true});
const click=name=>button(name).click();
const action=name=>button(name).evaluate(el=>el.click());
const select=(name,id)=>page.getByRole('combobox',{name,exact:true}).selectOption(id);
const slider=page.getByRole('slider',{name:'Progresso Genesis'});
const wait=ms=>page.waitForTimeout(ms);
const url=process.env.STUDY_URL||'http://127.0.0.1:4321/estudo-residencia/?tecnico=1';
await page.addInitScript(()=>{
 const stats=window.loadStats={tasks:[],programs:0,shaders:0};
 if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(list=>stats.tasks.push(...list.getEntries().map(t=>[t.startTime,t.duration]))).observe({type:'longtask'});
 for(const [method,key] of [['createProgram','programs'],['compileShader','shaders'],['drawElements','firstDraw']]){
  const proto=WebGL2RenderingContext.prototype,orig=proto[method];
  proto[method]=function(...args){if(key==='firstDraw'){stats.firstDraw=performance.now();proto[method]=orig;}else stats[key]++;return orig.apply(this,args);};
 }
});
async function open(){
 await page.goto(url);
 await page.waitForSelector('astro-island:not([ssr])',{state:'attached'});
 await page.addStyleTag({content:'astro-dev-toolbar{display:none!important}'});
 const label=base?'Final Art Direction':'Performance Engineering';
 await click('Architectural Genesis — '+label);
 await button('Abrir cena 3D').evaluate(e=>{window.loadStats.open=performance.now();e.click()});
 await page.waitForFunction(()=>window.__verticeCameraQA&& !Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Reproduzir').disabled);
 await page.evaluate(()=>window.loadStats.ready=performance.now());
 await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('.hdr')));
 await wait(650);
 await page.evaluate(async()=>{
  const url=performance.getEntriesByType('resource').find(e=>e.name.includes('react-three_fiber')).name;
  const {store}=(await import(url))._roots.get(document.querySelector('canvas'));
  const {gl,scene}=store.getState(),ctx=gl.getContext(),gpu=ctx.getExtension('WEBGL_debug_renderer_info');
  window.loadStats.device=gpu?ctx.getParameter(gpu.UNMASKED_RENDERER_WEBGL):null;
  window.loadStats.timer=!!ctx.getExtension('EXT_disjoint_timer_query_webgl2');
  const stats=window.sample={frames:[],details:false,store};
  const original=gl.render;
  const ext=ctx.getExtension('EXT_disjoint_timer_query_webgl2');
  const pending=[];
  let counter=0;
  stats.gpu=[];
  function poll(){
   const disjoint=ctx.getParameter(ext.GPU_DISJOINT_EXT);
   while(pending.length&&(disjoint||ctx.getQueryParameter(pending[0].q,ctx.QUERY_RESULT_AVAILABLE))){
    const {q,time}=pending.shift();
    if(!disjoint)stats.gpu.push({time,ms:ctx.getQueryParameter(q,ctx.QUERY_RESULT)/1e6});
    ctx.deleteQuery(q);
   }
  }
  gl.render=function(s,c){
   if(s!==scene)return original.call(gl,s,c);
   const t=performance.now();
   const lineTime=window.__verticeCameraQA?.()?.time;
   let q;
   if(stats.query&&ext){
    poll();
    if(++counter%6===0&&pending.length<6&&!ctx.getQuery(ext.TIME_ELAPSED_EXT,ctx.CURRENT_QUERY)){
     q=ctx.createQuery();ctx.beginQuery(ext.TIME_ELAPSED_EXT,q);
    }
   }
   original.call(gl,s,c);
   if(q){ctx.endQuery(ext.TIME_ELAPSED_EXT);pending.push({q,time:lineTime})}
   const end=performance.now(),info=gl.info;
   stats.frames.push({t,end,time:lineTime,...info.render,...info.memory,programs:info.programs.length,dpr:gl.getPixelRatio(),heap:performance.memory?.usedJSHeapSize});
  };
 });
 return page.evaluate(()=>({...loadStats,network:performance.getEntriesByType('resource').map(({name,transferSize,encodedBodySize,decodedBodySize,duration})=>({name,transferSize,encodedBodySize,decodedBodySize,duration}))}));
}
async function counters(){
 await page.evaluate(()=>{
  const {gl,scene}=sample.store.getState(),ctx=gl.getContext();
  const original=gl.renderBufferDirect,sub=ctx.bufferSubData;
  const map=new WeakMap(),mats=new Set(),depth=new Set(),arrays=new Set(),usage={};
  scene.traverse(o=>{
   if(o.material)mats.add(o.material);
   if(o.customDepthMaterial)depth.add(o.customDepthMaterial);
   for(const a of [...Object.values(o.geometry?.attributes||{}),o.geometry?.index,o.instanceMatrix,o.instanceColor])if(a?.array)arrays.add(a.array);
   for(const a of [o.material?.map,o.material?.bumpMap,o.material?.roughnessMap])if(a?.image?.src){const k=a.image.src;usage[k]=(usage[k]||0)+1;}
   map.set(o,o.isLineSegments?'lines':o.name.startsWith('environment-')?'landscape':o.material?.isMeshPhysicalMaterial?'glass':o.name==='surface'?'architecture':o.name==='instances'?'slats':'auxiliary');
  });
  sample.inventory={materials:mats.size,depth:depth.size,buffers:[...arrays].reduce((s,a)=>s+a.byteLength,0),usage};
  ctx.bufferSubData=function(...args){
   if(sample.count){const a=args[2];sample.count.uploads++;sample.count.bytes+=args[4]?args[4]*a.BYTES_PER_ELEMENT:a.byteLength-(args[3]||0)*a.BYTES_PER_ELEMENT;}
   return sub.apply(this,args);
  };
  gl.renderBufferDirect=function(...args){
   const o=args[4],rt=gl.getRenderTarget(),info=gl.info.render;
   const pass=args[3].isMeshDepthMaterial?'shadow':rt?'transmission':'main';
   const before=info.calls,tri=info.triangles;
   original.apply(this,args);
   if(!sample.count)return;
   const key=pass+'_'+map.get(o),target=sample.count.groups[key]??={calls:0,triangles:0};
   target.calls+=info.calls-before;target.triangles+=info.triangles-tri;
   if(rt)sample.count.targets[rt.texture.uuid]=[rt.width,rt.height,rt.samples];
  };
 });
}
async function measure(id,quality='ultra',plays=3){
 const result={id,quality,runs:[],seeks:[]};report.results.push(result);
 if(!base)await select('Perfil gráfico',quality);
 await select('Direção artística',id);
 await action('Apresentação em tela cheia');await wait(450);
 for(let i=0;i<plays;i++){
  await action('Reiniciar');await wait(200);
  await page.evaluate(query=>{sample.frames=[];sample.gpu=[];sample.query=query;sample.start=performance.now();},plan==='gpu');
  await action('Reproduzir');
  await page.waitForFunction(()=>sample.frames.at(-1)?.time===13,null,{timeout:90000});
  await wait(180);
  const run=await page.evaluate(()=>{
   const frames=sample.frames.filter((f,i)=>!i||f.time!==sample.frames[i-1].time);
   const ms=frames.slice(1).map((f,i)=>f.t-frames[i].t).sort((a,b)=>a-b);
   const duration=frames.at(-1).t-frames[0].t;
   const q=x=>ms[Math.ceil(x*ms.length)-1];
   sample.query=false;return {gpu:sample.gpu,start:sample.start,first:frames[0].t-sample.start,duration,frames,p50:q(.5),p95:q(.95),p99:q(.99),fps:ms.length*1000/duration,over50:ms.filter(t=>t>50).length,programs:loadStats.programs,tasks:loadStats.tasks.filter(t=>t[0]>=sample.start)};
  });
  result.runs.push(run);console.log(tag,id,quality,i,run.frames.length,run.fps.toFixed(2),run.p95);await save();
 }
 await page.keyboard.press('Escape');await wait(250);
 if(!report.inventory){
  await counters();report.inventory=await page.evaluate(()=>sample.inventory);
 }
 if(!plays){await slider.fill('13');await wait(300);}
 for(const time of [0,1.3,3.25,6.5,7.8,8.3,9.75,11.7,13]){
  await page.evaluate(()=>{sample.frames=[];sample.count={groups:{},targets:{},uploads:0,bytes:0};});
  await slider.fill(String(time));await wait(200);
  result.seeks.push(await page.evaluate(()=>({frames:sample.frames,...sample.count})));
  if(time!==7.8&&time!==8.3)await page.locator('canvas').screenshot({path:root+'/'+id+'-'+quality+'-'+Math.round(time/.13)+'.png'});
 }
 await page.evaluate(()=>{sample.frames=[];sample.count=null;});
 await wait(550);result.idle=await page.evaluate(()=>sample.frames);
 await save();
}
try{
 report.cold=await open();
 const tests=plan==='profiles'?['high','balanced','lite']:['ultra'];
 for(const quality of tests)for(const id of plan==='all'?['noir','realism','studio']:['noir']){
  if(report.results.length){report.inventory=null;await open();}
  await measure(id,quality,plan==='probe'?0:plan==='gpu'?1:3);
 }
 report.warm=await open();
 await page.emulateMedia({reducedMotion:'reduce'});await wait(350);
 if(base)await click('Reproduzir');
 await wait(350);
 report.reduced=await page.evaluate(()=>({time:window.__verticeCameraQA?.()?.time,image:!!document.querySelector('section img')?.naturalWidth,canvas:!!document.querySelector('canvas')}));
 assert.deepEqual(report.errors,[]);
}finally{await save();await browser.close();}
