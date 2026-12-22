import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile,writeFile} from 'node:fs/promises';
import {gzipSync,brotliCompressSync} from 'node:zlib';
import {heroConfig} from '../src/lib/hero-config.ts';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']});
const dir='qa/hero-integration/';
const report={browser:browser.version()};
function probe(){
  const data=window['testData']={frames:[],cls:0,lcp:null,events:[],programs:0};
  for (const type of ['largest-contentful-paint','layout-shift']) {
    new PerformanceObserver(list=>{for(const e of list.getEntries()){
      if(type==='layout-shift'){if(!e.hadRecentInput)data.cls+=e.value;}
      else data.lcp=e.startTime;
    }}).observe({type,buffered:true});
  }
  new MutationObserver(list=>{for(const {target} of list) if(target.id==='inicio')
    data.events.push([target.dataset.state,performance.now()]);
  }).observe(document,{attributes:true,subtree:true,attributeFilter:['data-state']});
  let frame;
  const raf=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>raf(t=>{if(frame?.t!==t)frame={t,calls:0};fn(t)});
  const proto=WebGL2RenderingContext.prototype;
  for(const method of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','createProgram']){
    const prev=proto[method];
    proto[method]=function(...args){
      if(method==='createProgram')data.programs++;
      else if(frame){
        if(!frame.calls){
          frame.heap=performance.memory?.usedJSHeapSize;
          frame.programs=data.programs;
          data.frames.push(frame);
        }
        frame.calls++;
      }
      return prev.apply(this,args);
    };
  }
}
async function run(id,url){
  const lab=id==='lab';
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  await page.addInitScript(probe);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))});
  await page.goto(url,{waitUntil:'domcontentloaded'});
  const click=name=>page.getByRole('button',{name,exact:true}).evaluate(el=>el.click());
  if(lab){
    await page.waitForSelector('astro-island:not([ssr])',{state:'attached'});
    await click('Architectural Genesis — Performance Engineering');
    await page.evaluate(()=>window['testData'].open=performance.now());
    await click('Abrir cena 3D');
    await page.waitForFunction(()=>window['__verticeCameraQA']&&Array.from(document.querySelectorAll('button')).some(el=>el.textContent==='Reproduzir'&&!el.disabled));
    await page.evaluate(()=>window['testData'].ready=performance.now());
    await click('Apresentação em tela cheia');
    await page.waitForTimeout(550);
    await page.evaluate(()=>window['testData'].start=performance.now());
    await click('Reproduzir');
    await page.waitForFunction(()=>window['__verticeCameraQA']().time>=13);
    await page.evaluate(()=>window['testData'].stop=performance.now());
  }else await page.waitForSelector('.hero[data-state="complete"]',{timeout:50000});
  await page.waitForTimeout(600);
  const count=await page.evaluate(()=>window['testData'].frames.length);
  await page.waitForTimeout(800);
  const raw=await page.evaluate(()=>{
    const gl=document.querySelector('canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
    const resources=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(e=>({
      path:new URL(e.name).pathname,transfer:e.transferSize,encoded:e.encodedBodySize,decoded:e.decodedBodySize
    }));
    return {...window['testData'],gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),resources};
  });
  await page.close();
  await writeFile(dir+id+'-frames.json',JSON.stringify(raw));
  const event=state=>raw.events.find(([s])=>s===state)[1];
  const start=lab?raw.start:event('playing'),end=lab?raw.stop:event('complete');
  const frames=raw.frames.filter(f=>f.t>=start&&f.t<end+35);
  const ms=frames.slice(1).map((frame,i)=>frame.t-frames[i].t).sort((a,b)=>a-b);
  const calls=frames.map(f=>f.calls),heap=frames.map(f=>f.heap);
  const sum=k=>raw.resources.reduce((n,r)=>n+r[k],0);
  const data=report[id]={gpu:raw.gpu,errors,ready:lab?raw.ready:event('ready'),wait:lab?raw.ready-raw.open:event('ready')-event('loading'),
    start,end,frames:frames.length,p50:ms[Math.floor(ms.length*.5)],p95:ms[Math.floor(ms.length*.95)],
    meanCalls:calls.reduce((a,b)=>a+b,0)/calls.length,maxCalls:Math.max(...calls),lastCalls:calls.at(-1),
    peakHeap:Math.max(...heap),idleFrames:raw.frames.length-count,programs:[frames[0].programs,frames.at(-1).programs],
    transfer:sum('transfer'),encoded:sum('encoded'),decoded:sum('decoded'),lcp:raw.lcp,cls:raw.cls};
  if(id==='production'){
    const files=raw.resources.filter(r=>r.path!=='/favicon.svg');
    for(const file of files){
      const buf=await readFile(file.path==='/'?'dist/index.html':'dist'+file.path);
      const text=file.path==='/'||/\.(js|css)$/.test(file.path);
      file.gzip=text?gzipSync(buf).length:buf.length;
      file.br=text?brotliCompressSync(buf).length:buf.length;
    }
    data.gzip=files.reduce((s,r)=>s+r.gzip,0);
    data.br=files.reduce((s,r)=>s+r.br,0);
    await writeFile(dir+'payload.json',JSON.stringify(files,null,2));
  }
  console.log(id,data);
  await writeFile(dir+'performance.json',JSON.stringify(report,null,2));
  assert.deepEqual(errors,[]);
  assert.equal(data.idleFrames,0);
  const expectedMs=(lab?13:heroConfig.duration)*1000;
  assert.ok(frames.length>10&&Math.abs(end-start-expectedMs)<1000);
}
try {
  await run('production','http://127.0.0.1:4322/');
  await run('development','http://127.0.0.1:4321/');
  await run('lab','http://127.0.0.1:4321/estudo-residencia/?tecnico=1');
} finally {await browser.close()}
