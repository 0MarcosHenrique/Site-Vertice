import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
await mkdir('qa/formation',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={errors:[],captures:[],checks:[]};
try{
 const page=await browser.newPage({viewport:{width:1500,height:1000}});
 await page.addInitScript(()=>{window.metrics={draws:0,buffers:0,programs:0};const p=WebGL2RenderingContext.prototype;for(const [method,key] of [['drawArrays','draws'],['drawElements','draws'],['drawArraysInstanced','draws'],['drawElementsInstanced','draws'],['bufferSubData','buffers'],['createProgram','programs']]){const old=p[method];p[method]=function(...args){window.metrics[key]++;return old.apply(this,args);};}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 await page.goto('http://127.0.0.1:4321/estudo-residencia/?tecnico=1');await page.waitForSelector('astro-island:not([ssr])');
 await page.getByRole('button',{name:'Abrir cena 3D'}).click();await page.locator('canvas').waitFor();
 await page.getByRole('button',{name:'Architectural Genesis — Construção'}).click();
 const slider=page.getByRole('slider',{name:'Progresso Genesis'}),canvas=page.locator('canvas');
 await page.waitForTimeout(800);
 for(const [view,label] of [['presentation','Apresentação'],['front','Frontal'],['three-quarter','3/4 direita']]){
  await page.getByRole('button',{name:label,exact:true}).click();
  for(const percent of [0,10,25,40,50,60,75,90,100]){
   await slider.fill(String(percent/10));await page.waitForTimeout(160);
   const path=`qa/formation/${view}-${percent}.png`;await canvas.screenshot({path});report.captures.push(path);
  }
 }
 await page.getByLabel('Superfícies').selectOption('existing');await slider.fill('6');await page.waitForTimeout(400);await canvas.screenshot({path:'qa/formation/existing-60.png'});
 await slider.fill('10');await page.waitForTimeout(200);await canvas.screenshot({path:'qa/formation/existing-100.png'});
 await page.getByLabel('Superfícies').selectOption('mono');await page.waitForTimeout(150);
 const initial=await page.evaluate(()=>({...window.metrics}));await slider.fill('5');await page.waitForTimeout(250);const after=await page.evaluate(()=>({...window.metrics}));await page.waitForTimeout(500);const idle=await page.evaluate(()=>({...window.metrics}));
 report.metrics={seekDraws:after.draws-initial.draws,seekBuffers:after.buffers-initial.buffers,programs:after.programs,idleDraws:idle.draws-after.draws,idleBuffers:idle.buffers-after.buffers};
 await page.getByLabel('Velocidade').selectOption('2');let last;
 for(let n=0;n<2;n++){await page.getByRole('button',{name:'Reiniciar',exact:true}).click();await page.getByRole('button',{name:'Reproduzir',exact:true}).click();await page.waitForFunction(()=>Number(document.querySelector('[aria-label="Progresso Genesis"]').value)===10);await page.waitForTimeout(150);const shot=await canvas.screenshot();if(last)assert.ok(last.equals(shot));last=shot;}
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Reiniciar',exact:true}).click();await page.getByRole('button',{name:'Reproduzir',exact:true}).click();assert.equal(await slider.inputValue(),'10');
 await page.getByRole('button',{name:'Apresentação em tela cheia'}).click();await page.keyboard.press('Escape');assert.equal(await page.getByRole('button',{name:'Voltar ao painel (Esc)'}).count(),0);
 for(const [name,file] of [['Sólido','solid'],['Wireframe','wireframe'],['Combinado','combined'],['Architectural Genesis — Linhas','genesis']]){await page.getByRole('button',{name,exact:true}).click();await page.waitForTimeout(150);await canvas.screenshot({path:`qa/formation/return-${file}.png`});}
 for(const width of [390,768]){await page.setViewportSize({width,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);}
 report.checks=['27 states and angles','existing finishes','two identical full cycles','reverse seek','reduced motion','presentation Escape','previous modes'];
 assert.deepEqual(report.errors,[]);
}finally{await browser.close();await writeFile('qa/formation/browser.json',JSON.stringify(report,null,2));}
console.log(JSON.stringify(report,null,2));
