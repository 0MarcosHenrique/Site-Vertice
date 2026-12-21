import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ channel: 'chrome' });
const dir = 'qa/hero-integration';
await mkdir(dir, {recursive: true});
try {
  const page = await browser.newPage({viewport:{width:1920,height:1080}});
  page.on('pageerror',console.error);
  page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,600))});
  await page.route('**/images/hero/genesis-*.webp',route=>route.fulfill({path:'public/images/hero/residence-768.webp'}));
  await page.goto(process.env.HERO_URL || 'http://127.0.0.1:4322/');
  await page.addStyleTag({content:'astro-dev-toolbar,.site-header,.hero::after,.hero picture{display:none!important}'});
  await page.waitForSelector('.hero:is([data-state="playing"],[data-state="fallback"])',{timeout:35000});
  console.log(await page.locator('.hero').evaluate(el=>({...el.dataset})));
  assert.equal(await page.locator('.hero').getAttribute('data-state'),'playing');
  await page.locator('.skip-intro').click();
  await page.waitForSelector('.hero[data-state="complete"]');
  const shots=[];
  for(const [name,width,height] of [['1920',1920,1080],['portrait',828,1792],['tablet',1152,1536],['square',1440,1280],['wide',2580,1080]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(650);
    assert.equal(await page.locator('.site-header').isVisible(), false);
    assert.equal(await page.locator('.hero-scene canvas').isVisible(), true);
    const png=await page.screenshot({path:dir+'/scene-'+name+'.png'});
    shots.push([name,png,width]);
    if(name==='1920')shots.push(['1280',png,1280]);
  }
  for(const [name,png,width] of shots) {
    const output=await sharp(png).resize({width,withoutEnlargement:true}).webp({quality:88,effort:5}).toFile('public/images/hero/genesis-'+name+'.webp');
    console.log(name,output.size);
  }
} finally {await browser.close()}
