import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const dir='qa/performance-engineering/';
const plan=process.argv[2]||'lifecycle';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const report={checks:[],errors:[],expected:[],cycles:[],views:[]};
const page=await browser.newPage({viewport:{width:1366,height:768}});
const cdp=await page.context().newCDPSession(page);
await cdp.send('Performance.enable');
page.setDefaultTimeout(15000);
let intentional=false;
page.on('pageerror',err=>report.errors.push(err.message));
page.on('console',m=>{if(m.type()==='error')(intentional?report.expected:report.errors).push(m.text().slice(0,300))});
const save=()=>writeFile(dir+plan+'.json',JSON.stringify(report,null,2));
const button=name=>page.getByRole('button',{name,exact:true});
const click=name=>button(name).click();
const select=(name,value)=>page.getByRole('combobox',{name,exact:true}).selectOption(value);
const slider=page.getByRole('slider',{name:'Progresso Genesis'});
const canvas=page.locator('canvas');
const wait=ms=>page.waitForTimeout(ms);
const time=()=>page.evaluate(()=>window.__verticeCameraQA?.()?.time);
const frame=()=>page.evaluate(async()=>{
 const url=performance.getEntriesByType('resource').find(e=>e.name.includes('react-three_fiber')).name;
 const fiber=await import(url);
 const root=fiber._roots.get(document.querySelector('canvas'));
 if(!root)return {roots:fiber._roots.size};
 const {gl,scene}=root.store.getState(),materials=new Set(),depth=new Set();
 let casters=0,instances=0;
 scene.traverse(o=>{if(o.material)materials.add(o.material);if(o.customDepthMaterial)depth.add(o.customDepthMaterial);});
 scene.traverseVisible(o=>{if(o.isMesh&&o.castShadow)casters++;if(o.name.startsWith('environment-')&&o.isInstancedMesh)instances+=o.count;});
 const shadow=scene.getObjectByName('cinematic-study')?.children.find(o=>o.isDirectionalLight)?.shadow;
 return {roots:fiber._roots.size,materials:materials.size,depth:depth.size,...gl.info.memory,programs:gl.info.programs.length,...gl.info.render,dpr:gl.getPixelRatio(),transmission:gl.transmissionResolutionScale,shadow:shadow?.map?.width,casters,instances};
});
const ready=async()=>{
 await page.waitForFunction(()=>window.__verticeCameraQA&&Array.from(document.querySelectorAll('button')).some(b=>b.textContent==='Reproduzir'&&!b.disabled));
 await wait(220);
};
const mode='Architectural Genesis — Performance Engineering';
async function visit(){
 await page.goto(process.env.STUDY_URL||'http://127.0.0.1:4321/estudo-residencia/?tecnico=1');
 await page.waitForSelector('astro-island:not([ssr])',{state:'attached'});
 await page.addStyleTag({content:'astro-dev-toolbar{display:none!important}'});
 await click(mode);
}
const open=async()=>{await click('Abrir cena 3D');await ready();};
async function check(label,fn){
 try{await fn();report.checks.push(label);console.log('ok',label);}
 catch(e){report.errors.push([label,e.message.slice(0,500)]);console.error('failed',label,e.message.slice(0,350));}
 await save();
}
const paused=async()=>{
 await wait(330);
 const a=await frame();await wait(600);const b=await frame();
 assert.equal(a.frame,b.frame,'render loop at rest');
};
const image=async()=>{await page.waitForFunction(()=>!!document.querySelector('section img')?.naturalWidth)};
async function loops(){
 for(let i=0;i<20;i++){
  await open();
  await select('Perfil gráfico',['ultra','high','balanced','lite'][i%4]);
  await select('Direção artística',['noir','realism','studio'][i%3]);
  await select('Preset de câmera',['monumental','orbit','reveal'][i%3]);
  await click('Reproduzir');await wait(280);await click('Pausar');
  await slider.fill('13');await wait(190);
  const live=await frame();
  await click('Sólido');await wait(170);
  await click('Encerrar 3D');await wait(730);
  const closed=await frame();
  const metrics=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.filter(m=>['JSHeapUsedSize','Nodes','JSEventListeners','Documents','LayoutCount'].includes(m.name)).map(m=>[m.name,m.value]));
  report.cycles.push({i,live,closed,metrics});await save();
  assert.equal(closed.roots,0);assert.equal(await canvas.count(),0);assert.equal(await time(),undefined);
  await click(mode);
 }
}
async function behavior(){
 await open();
 await check('seek, reverse, repeat, categories',async()=>{
  await slider.fill('6.5');await wait(350);const a=await canvas.screenshot();
  await slider.fill('13');await slider.fill('0');await slider.fill('6.5');await wait(350);assert.ok(a.equals(await canvas.screenshot()));
  const box=page.getByRole('checkbox',{name:'Linhas visíveis'});await box.uncheck();await wait(160);assert.equal((await frame()).lines,0);
  await box.check();await wait(180);assert.ok((await frame()).lines>0);
 });
 await check('comparator preserves cursor',async()=>{
  await slider.fill('8.3');await wait(250);
  for(const id of ['baseline','optimized']){
   await select('Comparação',id);await ready();await wait(500);
   const stat=await frame();report[id]={time:await time(),stat};
   assert.equal(await time(),8.3);
  }
 });
 await check('metrics, idle, offscreen, visible',async()=>{
  await slider.fill('2');await page.getByText('Métricas de renderização',{exact:true}).click();
  await wait(450);await paused();
  await click('Reproduzir');await wait(1050);
  assert.ok(await time()>2.2);
  report.panel=await page.locator('details').first().innerText();
  await page.evaluate(()=>window.scrollTo(0,0));await wait(350);
  const hidden=await time();await wait(500);assert.equal(await time(),hidden);
  await canvas.scrollIntoViewIfNeeded();await wait(480);assert.ok(await time()>hidden);
  await click('Pausar');await paused();await page.getByText('Métricas de renderização',{exact:true}).click();
 });
 await check('restart and replay',async()=>{
  await click('Reiniciar');await wait(220);assert.equal(await time(),0);
  await select('Velocidade','2');
  let final;
  for(let i=0;i<2;i++){
   await click('Reproduzir');await page.waitForFunction(()=>window.__verticeCameraQA?.()?.time===13);
   await wait(300);const end=await canvas.screenshot();
   if(final)assert.ok(final.equals(end));final=end;
  }
  await paused();
 });
 await check('free camera, stable shadows, return to animated shadows',async()=>{
  await slider.fill('11.7');await wait(250);await slider.fill('13');await wait(250);
  const first=await frame();
  await select('Orientação final','left');await wait(190);const second=await frame();
  report.shadowReuse=[first,second];
  assert.ok(second.calls<first.calls);
  await select('Controle da câmera','free');await canvas.hover();await page.mouse.wheel(0,120);await wait(250);
  await select('Orientação final','right');await click('Restaurar câmera cinematográfica');
  await slider.fill('6.5');await wait(250);assert.ok((await frame()).lines>0);
 });
 await check('responsive',async()=>{
  for(const [width,height] of [[360,800],[390,844],[768,1024],[1024,768],[1366,768],[1920,1080],[2560,1440],[2560,1080]]){
   await page.setViewportSize({width,height});
   const quality=['ultra','high','balanced','lite'][report.views.length%4];
   await select('Perfil gráfico',quality);await slider.fill('3.25');await wait(160);await slider.fill('13');await wait(350);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   await canvas.screenshot({path:dir+'viewport-'+width+'x'+height+'.png'});
   const live=await frame();
   await click('Apresentação em tela cheia');await wait(300);
   await page.screenshot({path:dir+'fullscreen-'+width+'x'+height+'.png'});
   await page.keyboard.press('Escape');
   report.views.push({width,height,quality,overflow,live});
  }
  assert.ok(report.views.every(v=>v.overflow<=0));
  await page.setViewportSize({width:1366,height:768});
 });
 await check('static and reduced motion',async()=>{
  await select('Perfil gráfico','static');await image();assert.equal(await canvas.count(),0);
  await select('Perfil gráfico','high');await ready();assert.equal(await time(),13);
  await page.emulateMedia({reducedMotion:'reduce'});await image();assert.equal(await canvas.count(),0);
  await page.emulateMedia({reducedMotion:'no-preference'});await ready();
 });
 await check('WebGL loss, restoration, retry',async()=>{
  await slider.fill('6.5');await wait(300);
  await canvas.evaluate(el=>{window.loss=el.getContext('webgl2').getExtension('WEBGL_lose_context');window.loss.loseContext()});
  await image();await wait(400);await page.evaluate(()=>window.loss.restoreContext());
  await page.getByText(/Contexto restaurado/).waitFor();await button('Tentar novamente').first().click();await ready();
  assert.equal(await time(),6.5);
 });
}
async function failures(){
 intentional=true;
 for(const pattern of ['**/textures/residence/wood-color.webp','**/environments/*.hdr']){
  await check(pattern,async()=>{
   await page.route(pattern,r=>r.abort());await visit();await click('Abrir cena 3D');await image();
   await page.unroute(pattern);await button('Tentar novamente').first().click();await ready();
  });
 }
 await check('shader diagnostic and retry',async()=>{
  await visit();await open();
  await page.evaluate(async()=>{
   const url=performance.getEntriesByType('resource').find(e=>e.name.includes('react-three_fiber')).name;
   const {gl}=(await import(url))._roots.get(document.querySelector('canvas')).store.getState();
   const ctx=gl.getContext();
   gl.debug.onShaderError(ctx,ctx.createProgram(),ctx.createShader(ctx.VERTEX_SHADER),ctx.createShader(ctx.FRAGMENT_SHADER));
  });
  await image();await button('Tentar novamente').first().click();await ready();
 });
 await check('WebGL unavailable',async()=>{
  await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:original.call(this,type,...args)}});
  await visit();await click('Abrir cena 3D');await image();assert.equal(await canvas.count(),0);
 });
}
try{
 await visit();
 if(plan==='lifecycle')await loops();
 else if(plan==='failures')await failures();
 else await behavior();
 assert.deepEqual(report.errors,[]);
}finally{await save();await browser.close();}
