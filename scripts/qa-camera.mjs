import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const directory='qa/camera-choreography';await mkdir(directory,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={errors:[],checks:[],poses:[],responsive:[]};
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 await page.addInitScript(()=>{window.metrics={draws:0,buffers:0,programs:0};const proto=WebGL2RenderingContext.prototype;for(const [method,key] of [['drawArrays','draws'],['drawElements','draws'],['drawArraysInstanced','draws'],['drawElementsInstanced','draws'],['bufferSubData','buffers'],['createProgram','programs']]){const original=proto[method];proto[method]=function(...args){window.metrics[key]++;return original.apply(this,args);};}});
 await page.goto('http://127.0.0.1:4321/estudo-residencia/?tecnico=1');await page.addStyleTag({content:'astro-dev-toolbar {display:none!important}'});await page.waitForSelector('astro-island:not([ssr])');
 const click=async name=>page.getByRole('button',{name,exact:true}).click();
 await click('Abrir cena 3D');const canvas=page.locator('canvas');await canvas.waitFor();
 const slider=page.getByRole('slider',{name:'Progresso Genesis'});
 const capture=async name=>{await page.waitForTimeout(150);return canvas.screenshot({path:`${directory}/${name}.png`});};
 const pose=()=>page.evaluate(()=>window.__verticeCameraQA());
 await click('Architectural Genesis — Environment');await slider.fill('13');await page.waitForTimeout(900);const before=await capture('04b-before');
 await click('3/4 direita');await capture('04b-technical-right');await click('Apresentação');
 await click('Architectural Genesis — Camera Choreography');await page.waitForFunction(()=>!!window.__verticeCameraQA);
 for(const preset of ['monumental','orbit','reveal'])for(const orientation of ['right','left']){
  await page.getByRole('combobox', {name:'Preset de câmera',exact:true}).selectOption(preset);await page.getByRole('combobox', {name:'Orientação final',exact:true}).selectOption(orientation);
  for(const progress of (process.argv.includes('--smoke')?[100]:[0,10,25,50,75,90,100])){
   await slider.fill(String(Number((progress*.13).toFixed(2))));await capture(`${preset}-${orientation}-${progress}`);report.poses.push({preset,orientation,progress,...await pose()});
  }
  if(!process.argv.includes('--smoke')){await click('Apresentação em tela cheia');await capture(`${preset}-${orientation}-fullscreen`);await page.keyboard.press('Escape');}
 }
 report.checks.push('three camera presets and two orientations');
 if(!process.argv.includes('--smoke')){
  await page.getByRole('combobox', {name:'Preset de câmera',exact:true}).selectOption('monumental');await page.getByRole('combobox', {name:'Orientação final',exact:true}).selectOption('right');
  await slider.fill('7.8');const partial=await capture('seek-before'),partialPose=await pose();await slider.fill('13');await slider.fill('0');await slider.fill('7.8');assert.ok(partial.equals(await capture('seek-after')));assert.deepEqual(await pose(),partialPose);
  const metricsA=await page.evaluate(()=>({...window.metrics}));await slider.fill('8.3');await page.waitForTimeout(250);const metricsB=await page.evaluate(()=>({...window.metrics}));await page.waitForTimeout(500);const metricsC=await page.evaluate(()=>({...window.metrics}));report.metrics={seekDraws:metricsB.draws-metricsA.draws,seekBuffers:metricsB.buffers-metricsA.buffers,seekCompiles:metricsB.programs-metricsA.programs,idleDraws:metricsC.draws-metricsB.draws,idleBuffers:metricsC.buffers-metricsB.buffers};assert.equal(report.metrics.seekCompiles,0);assert.equal(report.metrics.idleDraws,0);
  await page.getByRole('combobox', {name:'Controle da câmera',exact:true}).selectOption('fixed');const frozen=await pose();await slider.fill('12');const fixed=await pose();assert.deepEqual(fixed.position,frozen.position);assert.deepEqual(fixed.quaternion,frozen.quaternion);
  await page.getByRole('combobox', {name:'Controle da câmera',exact:true}).selectOption('free');const freeStart=await pose();assert.ok(freeStart.position.every((v,i)=>Math.abs(v-frozen.position[i])<1e-8),'Free handover preserves position within floating-point precision');
  await canvas.scrollIntoViewIfNeeded();const rect=await canvas.boundingBox();await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await page.mouse.down();await page.mouse.move(rect.x+rect.width/2+110,rect.y+rect.height/2+20,{steps:8});await page.mouse.up();await capture('free');const free=await pose();assert.notDeepEqual(free.position,freeStart.position);
  await page.mouse.wheel(0,-180);await capture('free-zoom');const zoomed=await pose();assert.notDeepEqual(zoomed.position,free.position);await slider.fill('4');assert.ok((await pose()).position.every((v,i)=>Math.abs(v-zoomed.position[i])<1e-8));
  await click('Restaurar câmera cinematográfica');await capture('restored');const restored=await pose();await slider.fill('0');await slider.fill('4');await page.waitForTimeout(120);assert.deepEqual((await pose()).position,restored.position);
  await click('3/4 esquerda');assert.equal((await pose()).control,'free');await capture('technical-left');await click('Restaurar câmera cinematográfica');
  await page.getByRole('combobox', {name:'Velocidade',exact:true}).selectOption('2');let last;
  for(let i=0;i<2;i++){await click('Reiniciar');await click('Reproduzir');await page.waitForFunction(()=>Number(document.querySelector('[aria-label="Progresso Genesis"]').value)===13);const final=await capture(`play-${i}`);if(last)assert.ok(last.equals(final));last=final;}
  const finalPose=await pose();await page.waitForTimeout(500);assert.deepEqual(await pose(),finalPose);
  await click('Reiniciar');await click('Reproduzir');await page.waitForTimeout(400);await click('Pausar');const paused=await pose();await page.waitForTimeout(300);assert.deepEqual(await pose(),paused);
  await page.emulateMedia({reducedMotion:'reduce'});await click('Reiniciar');await click('Reproduzir');assert.equal(await slider.inputValue(),'13');await page.waitForTimeout(100);const reduced=await pose();await slider.fill('3');await page.waitForTimeout(100);assert.deepEqual((await pose()).position,reduced.position);await page.emulateMedia({reducedMotion:'no-preference'});await slider.fill('13');
  await page.getByText('Iluminação e renderização',{exact:true}).click();
  for(const light of ['daylight','golden','dusk']){await page.getByRole('combobox', {name:'Preset',exact:true}).selectOption(light);await capture(`lighting-${light}`);}await page.getByRole('combobox', {name:'Preset',exact:true}).selectOption('golden');
  for(const composition of ['minimal','architectural','cinematic']){await page.getByRole('combobox', {name:'Ambientação',exact:true}).selectOption(composition);await capture(`landscape-${composition}`);}await page.getByRole('checkbox',{name:'Árvores periféricas (Cinematic)',exact:true}).uncheck();await capture('without-trees');await page.getByRole('combobox', {name:'Ambientação',exact:true}).selectOption('architectural');
  for(const [width,height] of [[360,900],[390,900],[768,1024],[1024,768],[1440,900],[1920,1080],[2560,1080]]){
   await page.setViewportSize({width,height});await capture(`responsive-${width}`);const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false);report.responsive.push({width,height,overflow,pose:await pose()});
  }
  await click('Apresentação em tela cheia');await capture('ultrawide-fullscreen');assert.ok((await pose()).aspect>2.35);report.ultrawide=await pose();await page.keyboard.press('Escape');
  await page.setViewportSize({width:390,height:844});await click('Apresentação em tela cheia');await capture('portrait-fullscreen');await page.keyboard.press('Escape');
  for(const preset of ['monumental','orbit','reveal'])for(const orientation of ['right','left']){await page.getByRole('combobox',{name:'Preset de câmera',exact:true}).selectOption(preset);await page.getByRole('combobox',{name:'Orientação final',exact:true}).selectOption(orientation);await capture(`mobile-${preset}-${orientation}`);}
  await page.setViewportSize({width:1440,height:1000});await click('Architectural Genesis — Environment');await slider.fill('13');assert.ok(before.equals(await capture('04b-after')),'04B appearance must be restored');assert.equal(await page.evaluate(()=>!!window.__verticeCameraQA),false);
  for(const name of ['Sólido','Wireframe','Combinado','Architectural Genesis — Linhas','Architectural Genesis — Construção','Architectural Genesis — Materialização','Architectural Genesis — Cinematic Rendering']){await click(name);if(name.startsWith('Architectural'))await slider.fill(await slider.getAttribute('max'));await capture('regression-'+name.split(' — ').at(-1));}
  report.checks.push('42 timeline captures','six fullscreen endpoints','deterministic seek/reverse','fixed camera freeze','free handover without jump','free orbit and zoom independent of clock','cinematic restore','technical presets','two identical plays','2x speed','final hold','pause','reduced motion','three lights','three landscapes and trees off','seven viewport sizes','true ultrawide fullscreen','six mobile endpoints','portrait fullscreen','exact 04B restore','seven previous modes');
 }
 assert.deepEqual(report.errors,[]);
}finally{await browser.close();await writeFile(`${directory}/browser${process.argv.includes('--smoke')?'-smoke':''}.json`,JSON.stringify(report,null,2));}
console.log(JSON.stringify({errors:report.errors,checks:report.checks,metrics:report.metrics,responsive:report.responsive},null,2));

