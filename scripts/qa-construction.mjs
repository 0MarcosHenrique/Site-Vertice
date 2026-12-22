import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={screenshots:[],checks:[],errors:[]};
try{
 const page=await browser.newPage({viewport:{width:1500,height:1000}});
 page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
 await page.goto('http://127.0.0.1:4321/estudo-residencia/?tecnico=1');await page.waitForSelector('astro-island:not([ssr])');
 await page.getByRole('button',{name:'Wireframe',exact:true}).waitFor();
 assert.equal(await page.locator('fieldset input[type=checkbox]').count(),14);
 await page.getByRole('button',{name:'Abrir cena 3D'}).click();const canvas=page.locator('canvas');await canvas.waitFor();await page.waitForTimeout(450);
 await canvas.screenshot({path:'qa/construction/dev-solid.png'});report.screenshots.push('solid');
 for(const [button,file] of [['Wireframe','lines'],['Combinado','combined']]){
  await page.getByRole('button',{name:button,exact:true}).click();await page.waitForTimeout(160);
  await canvas.screenshot({path:`qa/construction/dev-${file}.png`});report.screenshots.push(file);
 }
 await page.locator('fieldset input[type=checkbox]').nth(3).uncheck();assert.equal(await page.locator('fieldset input[type=checkbox]').nth(3).isChecked(),false);
 await canvas.screenshot({path:'qa/construction/dev-without-columns.png'});
 await page.locator('fieldset input[type=checkbox]').nth(3).check();
 await page.locator('fieldset select').selectOption('upper-balcony/cantilever-slab');await page.waitForTimeout(160);
 await canvas.screenshot({path:'qa/construction/dev-isolated-part.png'});
 await page.locator('fieldset select').selectOption('');await page.getByRole('button',{name:'Restaurar câmera'}).click();
 report.checks.push('14 stage toggles, solid/wireframe/combined, part isolation and reset');
 for(const width of [360,390,768,1440]){await page.setViewportSize({width,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`Overflow at ${width}`);}
 report.checks.push('360, 390, 768 and 1440px without horizontal overflow');assert.deepEqual(report.errors,[]);await page.close();
 const production=await browser.newPage();await production.goto('http://127.0.0.1:4322/estudo-residencia/?tecnico=1');await production.waitForSelector('astro-island:not([ssr])');
 assert.equal(await production.locator('fieldset').count(),0);assert.equal(await production.getByRole('button',{name:'Combinado'}).count(),0);
 report.checks.push('Production has no development inspector');await production.close();
}finally{await browser.close();await writeFile('qa/construction/browser-check.json',JSON.stringify(report,null,2));}
console.log(JSON.stringify(report,null,2));
