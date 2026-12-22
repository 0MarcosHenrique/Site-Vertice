import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const directory='qa/architectural-environment';await mkdir(directory,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={errors:[],checks:[],captures:[]};
try {
 const page=await browser.newPage({viewport:{width:1500,height:1000}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 await page.addInitScript(()=>{window.metrics={draws:0,buffers:0,programs:0,frames:{}};let frame=0;const raf=window.requestAnimationFrame;window.requestAnimationFrame=callback=>raf.call(window,time=>{frame=time;callback(time);});const proto=WebGL2RenderingContext.prototype;
  for(const [method,key] of [['drawArrays','draws'],['drawElements','draws'],['drawArraysInstanced','draws'],['drawElementsInstanced','draws'],['bufferSubData','buffers'],['createProgram','programs']]){const original=proto[method];proto[method]=function(...args){window.metrics[key]++;if(key==='draws')window.metrics.frames[frame]=(window.metrics.frames[frame]||0)+1;return original.apply(this,args);};}
 });
 await page.goto('http://127.0.0.1:4321/estudo-residencia/?tecnico=1');await page.addStyleTag({content:'astro-dev-toolbar {display:none!important}'});
 await page.waitForSelector('astro-island:not([ssr])');await page.getByRole('button',{name:'Abrir cena 3D',exact:true}).click();
 const canvas=page.locator('canvas');await canvas.waitFor();await page.waitForTimeout(600);
 const click=async name=>page.getByRole('button',{name,exact:true}).click();
 const capture=async name=>{await page.waitForTimeout(180);const path=`${directory}/${name}.png`;report.captures.push(path);return canvas.screenshot({path});};
 const slider=page.getByRole('slider',{name:'Progresso Genesis'});
 await click('Architectural Genesis — Cinematic Rendering');await slider.fill('13');await page.waitForTimeout(900);const before=await capture('04a-before');
 const started=Date.now();await click('Architectural Genesis — Environment');await slider.fill('13');await page.waitForTimeout(1000);report.loadAndSettleMs=Date.now()-started;
 for(const preset of ['minimal','architectural','cinematic']) {
  await page.getByRole('combobox',{name:'Ambientação',exact:true}).selectOption(preset);
  for(const [view,label] of [['front','Frontal'],['right','3/4 direita'],['left','3/4 esquerda']]){await click(label);await capture(`${preset}-${view}`);}
 }
 report.checks.push('three compositions and three angles');
 if(!process.argv.includes('--smoke')){
  await page.getByRole('combobox',{name:'Ambientação',exact:true}).selectOption('architectural');await click('Apresentação');
  for(const percent of [0,10,25,40,50,60,75,90,100]){await slider.fill(String(Number((percent*.13).toFixed(2))));await capture(`progress-${percent}`);}
  await click('Frontal');const buffer=await capture('final-front');
  for(const [name,left,top,width,height] of [['path',690,470,460,170],['grass',50,470,450,170],['vegetation',440,450,310,190],['minerals',980,470,210,160],['contact',260,450,500,95],['shadows',1060,430,300,170]]) await sharp(buffer).extract({left,top,width,height}).resize(width*2,height*2).toFile(`${directory}/detail-${name}.png`);
  for(const light of ['daylight','golden','dusk']){await page.getByRole('combobox',{name:'Preset',exact:true}).selectOption(light);await click('3/4 direita');await capture(`lighting-${light}`);}
  await page.getByRole('combobox',{name:'Preset',exact:true}).selectOption('golden');await click('Apresentação');
  report.finalCompositionMetrics=[];
  for(const preset of ['minimal','architectural','cinematic']){
    await page.getByRole('combobox',{name:'Ambientação',exact:true}).selectOption(preset);await page.waitForTimeout(200);
    const a=await page.evaluate(()=>({...window.metrics}));await page.getByRole('slider',{name:'Rotação ambiental',exact:true}).fill('36');await page.waitForTimeout(220);const b=await page.evaluate(()=>({...window.metrics}));
    report.finalCompositionMetrics.push({preset,draws:b.draws-a.draws,bufferUpdates:b.buffers-a.buffers,compiles:b.programs-a.programs,frames:Object.entries(b.frames).filter(([key])=>!a.frames[key]).map(([,draws])=>draws)});
    await page.getByRole('slider',{name:'Rotação ambiental',exact:true}).fill('35');
  }
  await page.getByRole('combobox',{name:'Ambientação',exact:true}).selectOption('architectural');await page.waitForTimeout(200);
  const beforeMetrics=await page.evaluate(()=>({...window.metrics}));await slider.fill('7.8');await page.waitForTimeout(250);const afterMetrics=await page.evaluate(()=>({...window.metrics}));await page.waitForTimeout(500);const idle=await page.evaluate(()=>({...window.metrics}));
  report.metrics={seekDraws:afterMetrics.draws-beforeMetrics.draws,seekBuffers:afterMetrics.buffers-beforeMetrics.buffers,seekCompiles:afterMetrics.programs-beforeMetrics.programs,programs:afterMetrics.programs,idleDraws:idle.draws-afterMetrics.draws,idleBuffers:idle.buffers-afterMetrics.buffers,seekFrames:Object.entries(afterMetrics.frames).filter(([key])=>!beforeMetrics.frames[key]).map(([,draws])=>draws)};
  assert.equal(report.metrics.seekCompiles,0);assert.equal(report.metrics.idleDraws,0);assert.equal(report.metrics.idleBuffers,0);
  const partial=await capture('reverse-target');await slider.fill('13');await slider.fill('0');await slider.fill('7.8');assert.ok(partial.equals(await capture('reverse-return')));
  await page.getByLabel('Velocidade').selectOption('2');let last;
  await click('Reiniciar');await click('Reproduzir');await page.waitForTimeout(350);await click('Pausar');const paused=await slider.inputValue();await page.waitForTimeout(250);assert.equal(await slider.inputValue(),paused);
  for(let i=0;i<2;i++){await click('Reiniciar');await click('Reproduzir');await page.waitForFunction(()=>Number(document.querySelector('[aria-label="Progresso Genesis"]').value)===13);const final=await capture(`play-${i}`);if(last)assert.ok(last.equals(final));last=final;}
  for(const name of ['Terreno','Gramado','Vegetação ornamental','Elementos minerais','Árvores periféricas (Cinematic)']){await page.getByRole('checkbox',{name,exact:true}).uncheck();await page.waitForTimeout(100);await page.getByRole('checkbox',{name,exact:true}).check();}
  await page.getByRole('combobox',{name:'Ambientação',exact:true}).selectOption('cinematic');await page.getByRole('checkbox',{name:'Árvores periféricas (Cinematic)',exact:true}).uncheck();await capture('cinematic-without-trees');await page.getByRole('checkbox',{name:'Árvores periféricas (Cinematic)',exact:true}).check();
  await page.getByRole('slider',{name:'Densidade vegetal'}).fill('0.25');await capture('density-low');await page.getByRole('slider',{name:'Densidade vegetal'}).fill('1');await capture('density-high');
  await page.getByRole('combobox',{name:'Ambientação',exact:true}).selectOption('architectural');await page.getByRole('slider',{name:'Densidade vegetal'}).fill('0.8');
  await page.emulateMedia({reducedMotion:'reduce'});await click('Reiniciar');await click('Reproduzir');assert.equal(await slider.inputValue(),'13');
  await click('Apresentação em tela cheia');await capture('fullscreen');await page.keyboard.press('Escape');assert.equal(await page.getByRole('button',{name:'Voltar ao painel (Esc)',exact:true}).count(),0);
  await click('Architectural Genesis — Cinematic Rendering');await slider.fill('13');await page.waitForTimeout(500);assert.ok(before.equals(await capture('04a-after')),'04A must restore exactly');
  for(const name of ['Sólido','Wireframe','Combinado','Architectural Genesis — Linhas','Architectural Genesis — Construção','Architectural Genesis — Materialização']){await click(name);await page.waitForTimeout(100);if(name.startsWith('Architectural'))await slider.fill(await slider.getAttribute('max'));await capture('regression-'+name.split(' — ').at(-1));}
  await click('Architectural Genesis — Environment');await slider.fill('13');
  const fixed=await capture('before-orbit');await canvas.scrollIntoViewIfNeeded();const rect=await canvas.boundingBox();await page.mouse.move(rect.x+rect.width*.5,rect.y+rect.height*.5);await page.mouse.down();await page.mouse.move(rect.x+rect.width*.5+90,rect.y+rect.height*.5+30,{steps:8});await page.mouse.up();assert.ok(!fixed.equals(await capture('free-orbit')));await page.mouse.wheel(0,-160);await capture('free-zoom');await click('Apresentação');
  report.responsive=[];for(const width of [360,430,768,1366,1920]){await page.setViewportSize({width,height:900});await page.waitForTimeout(180);const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false);report.responsive.push({width,overflow});if(width===360){await capture('mobile-canvas');await page.screenshot({path:`${directory}/mobile.png`,fullPage:true});}}
  report.checks.push('nine timeline states','three light presets','deterministic reverse seek','play and pause','two identical plays','category toggles','density control','reduced motion','fullscreen and Escape','exact 04A restoration','six previous modes','free orbit and zoom','five responsive widths');
 }
 assert.deepEqual(report.errors,[]);
} finally {await browser.close();await writeFile(`${directory}/browser${process.argv.includes('--smoke')?'-smoke':''}.json`,JSON.stringify(report,null,2));}
console.log(JSON.stringify(report,null,2));

