import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const directory='qa/final-art-direction';await mkdir(directory,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const cycle=process.argv[2];
const report={errors:[],checks:[],captures:[]};
try {
 const page=await browser.newPage({viewport:{width:1500,height:1000}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-1400)),report.errors.push(m.text());});
 await page.addInitScript(()=>{window.metrics={draws:0,buffers:0,programs:0,frames:{}};let frame=0;const raf=window.requestAnimationFrame;window.requestAnimationFrame=callback=>raf.call(window,time=>{frame=time;callback(time);});const proto=WebGL2RenderingContext.prototype;
  for(const [method,key] of [['drawArrays','draws'],['drawElements','draws'],['drawArraysInstanced','draws'],['drawElementsInstanced','draws'],['bufferSubData','buffers'],['createProgram','programs']]){const original=proto[method];proto[method]=function(...args){window.metrics[key]++;if(key==='draws')window.metrics.frames[frame]=(window.metrics.frames[frame]||0)+1;return original.apply(this,args);};}
 });
 await page.goto(process.env.STUDY_URL||'http://127.0.0.1:4321/estudo-residencia/?tecnico=1');await page.addStyleTag({content:'astro-dev-toolbar {display:none!important}'});
 await page.waitForSelector('astro-island:not([ssr])');await page.getByRole('button',{name:'Abrir cena 3D',exact:true}).click();
 const canvas=page.locator('canvas');await canvas.waitFor();await page.waitForTimeout(600);
 const click=async name=>page.getByRole('button',{name,exact:true}).click();
 const capture=async name=>{await page.waitForTimeout(180);const path=`${directory}/${name}.png`;report.captures.push(path);return canvas.screenshot({path});};
 const slider=page.getByRole('slider',{name:'Progresso Genesis'});

 const select=(name,value)=>page.getByRole('combobox',{name,exact:true}).selectOption(value);
 const enter=async label=>{await click('Architectural Genesis — '+label);await page.waitForTimeout(420);await slider.fill('13');await page.waitForTimeout(650);};
 const stats=()=>page.evaluate(()=>({...window.metrics,frames:{...window.metrics.frames},heap:performance.memory?.usedJSHeapSize}));
 async function measure(){
  const a=await stats();
  await slider.fill('7.8');await page.waitForTimeout(440);
  const b=await stats();await slider.fill('8.3');await page.waitForTimeout(450);
  const c=await stats();await slider.fill('13');await page.waitForTimeout(500);
  const d=await stats();await page.waitForTimeout(500);const e=await stats();
  const delta=(from,to)=>({draws:to.draws-from.draws,buffers:to.buffers-from.buffers,programs:to.programs-from.programs,
    perFrame:Object.entries(to.frames).filter(([key])=>!from.frames[key]).map(([,value])=>value)});
  return {first:delta(a,b),seek:delta(b,c),end:delta(c,d),idle:delta(d,e),heapBytes:e.heap,programsTotal:e.programs};
 }
 let before;
 if(!cycle){
  await enter('Camera Choreography');
  report.previous=await measure();before=await capture('05-before');
  await slider.fill('1.3');await capture('05-lines');
 }
 await enter('Final Art Direction');
 for(const direction of ['noir','realism','studio']){
  await select('Direção artística',direction);
  await capture((cycle?cycle+'-':'')+direction+'-right');
  if(cycle)continue;
  report[direction]=await measure();
  assert.equal(report[direction].idle.draws,0);assert.equal(report[direction].idle.buffers,0);
  assert.equal(report[direction].seek.programs,0);
  await click('Apresentação em tela cheia');await capture(direction+'-fullscreen');await page.keyboard.press('Escape');
  await select('Materiais','previous');await capture(direction+'-previous');await select('Materiais','art');
  await select('Orientação final','left');await capture(direction+'-left');
  await click('Frontal');await capture(direction+'-front');
  await select('Orientação final','right');await click('Restaurar câmera cinematográfica');
  for(const n of [0,10,25,50,75,90,100]){
    await slider.fill(String(Number((n*.13).toFixed(2))));await capture(direction+'-'+n);
  }
  for(const garden of ['full','treeless','bare','low']){
    await select('Vegetação',garden);await capture(direction+'-garden-'+garden);
  }
  await select('Vegetação',direction==='studio'?'bare':'low');
  for(const width of [360,390,768,1024,1920]){
    await page.setViewportSize({width,height:width<500?844:1000});
    await capture(direction+'-mobile-'+width);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'overflow '+width);
  }
  await page.setViewportSize({width:1500,height:1000});
 }
 await select('Direção artística','noir');
 await slider.fill('3.25');await capture((cycle?cycle+'-':'')+'early');
 if(!cycle){
  const partial=await capture('reverse-before');
  await slider.fill('13');await slider.fill('0');await slider.fill('3.25');
  assert.ok(partial.equals(await capture('reverse-after')),'reverse pixels');
  await slider.fill('13');
  for(const preset of ['orbit','reveal','monumental']){
    await select('Preset de câmera',preset);await capture('camera-'+preset);
  }
  await page.getByText('Iluminação e renderização',{exact:true}).click();
  const interior=page.getByRole('checkbox',{name:'Iluminação interna'});
  await interior.uncheck();await capture('interior-off');await interior.check();
  await select('Velocidade','2');
  let last;
  for(let i=0;i<2;i++){
    await click('Reiniciar');await click('Reproduzir');
    await page.waitForFunction(()=>window.__verticeCameraQA()?.time===13,null,{timeout:60000});
    const final=await capture('play-'+i);if(last)assert.ok(last.equals(final),'repeat pixels');last=final;
  }
  await click('Reiniciar');await click('Reproduzir');await page.waitForTimeout(550);await click('Pausar');
  const pause=await slider.inputValue();await page.waitForTimeout(300);assert.equal(pause,await slider.inputValue());
  await page.emulateMedia({reducedMotion:'reduce'});await click('Reiniciar');await click('Reproduzir');
  assert.equal(await slider.inputValue(),'13');await page.emulateMedia({reducedMotion:'no-preference'});
  await enter('Camera Choreography');
  assert.ok(before.equals(await capture('05-after')),'05 restoration');
  for(const mode of ['Environment','Cinematic Rendering','Materialização','Construção','Linhas']){
   await click('Architectural Genesis — '+mode);await slider.fill(await slider.getAttribute('max'));await capture('return-'+mode);
  }
  for(const mode of ['Sólido','Wireframe','Combinado']){await click(mode);await capture('return-'+mode);}
  report.checks.push('3 directions × 3 views','7 times each','4 garden settings each','5 viewport widths each','fullscreen','materials comparison','3 camera presets','light control','reverse pixels','2 identical plays','pause','reduced motion','idle WebGL','05 restored pixel-exactly','9 previous modes');
 }
 assert.deepEqual(report.errors,[]);
}finally{
 await browser.close();
 await writeFile(directory+'/'+(cycle||'browser')+'.json',JSON.stringify(report,null,2));
}
