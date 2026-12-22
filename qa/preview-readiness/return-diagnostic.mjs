import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({channel:'chrome'});
const page = await browser.newPage({viewport:{width:1440,height:900}});
page.setDefaultTimeout(15000);
const events=[];
await page.addInitScript(() => {
  window.returnTrace=[];
  const scroll=window.scrollTo;
  window.scrollTo=function(...args){window.returnTrace.push({event:'scrollTo',at:performance.now(),y:scrollY,args,stack:new Error().stack}); return scroll.apply(this,args);};
  document.addEventListener('load',event=>{if(event.target instanceof HTMLImageElement)window.returnTrace.push({event:'image',at:performance.now(),y:scrollY,src:event.target.getAttribute('src')});},true);
});
let unblock;
const gate = new Promise(resolve=>unblock=resolve);
await page.route('**/images/studio/vertice-materialidade.webp', async route=>{await gate;await route.continue().catch(()=>{});});
try {
  await page.goto('http://127.0.0.1:4322/',{waitUntil:'domcontentloaded'});
  await page.waitForSelector('.hero[data-state="playing"]');
  await page.locator('.skip-intro').click();
  await page.locator('#contato .contact-cta').scrollIntoViewIfNeeded();
  await page.locator('#contato .contact-cta').focus();
  await page.keyboard.press('Enter');
  unblock();
  for(const delay of [50,200,1000,2000]){
    await page.waitForTimeout(delay);
    events.push(await page.evaluate(()=>({at:performance.now(),y:scrollY,hash:location.hash,heroY:document.getElementById('inicio').getBoundingClientRect().top,focus:document.activeElement?.id,trace:window.returnTrace})));
  }
  await writeFile('qa/preview-readiness/return-diagnostic.json',JSON.stringify(events,null,2));
  console.log(events.map(row=>({at:row.at,y:row.y,hash:row.hash})),events.at(-1).trace.slice(-6));
  assert.ok(events.at(-1).y < 2, 'Late image refresh must preserve the return to the Hero');
}finally{unblock();await browser.close();}
