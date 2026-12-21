import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'chrome'});
const root='qa/hero-integration';
const url=process.env.HERO_URL || 'http://127.0.0.1:4322/';
const frames=['poster','lines','structure','volumes','materials','final','studio'];
const sizes=[[360,800],[390,844],[768,1024],[1366,768],[1440,900],[1920,1080],[2560,1440],[3440,1440]];
const rows=[];
try {
  for(const [width,height] of sizes) {
    const dir=root+'/'+width+'x'+height;
    await mkdir(dir,{recursive:true});
    const page=await browser.newPage({viewport:{width,height},isMobile:width<800,hasTouch:width<800});
    const row={width,height,errors:[],times:[]};
    rows.push(row);
    page.on('pageerror',e=>row.errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error') row.errors.push(m.text().slice(0,500))});
    const shot=name=>page.screenshot({path:dir+'/'+name+'.png'});
    await page.addInitScript(()=>{
      window['transitions']=[];
      new MutationObserver(entries=>{
        for(const entry of entries)if(entry.target.id==='inicio') window['transitions'].push([entry.target.dataset.state,performance.now()]);
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['data-state']});
    });
    // Hold just the HDR until the initial image has been photographed.
    let release;
    const gate=new Promise(resolve=>{release=resolve});
    await page.route('**/*.hdr',async route=>{await gate;await route.continue()});
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('.hero[data-state="loading"]');
    await page.locator('.hero img').evaluate(img=>img.decode());
    await shot('poster');
    release();
    await page.waitForSelector('.hero[data-state="playing"]',{timeout:55000});
    for (const [index,ms] of [1220,3550,5750,8650].entries()) {
      row.times.push(await page.evaluate(async ms=>{
        const t=window['transitions'].find(([s])=>s==='playing')[1];
        await new Promise(r=>setTimeout(r,Math.max(0,t+ms-performance.now())));
        return performance.now()-t;
      },ms));
      await shot(frames[index+1]);
    }
    await page.waitForSelector('.hero[data-state="complete"]');
    await page.waitForTimeout(330);
    await shot('final');
    Object.assign(row,await page.evaluate(()=>({
      ratio:document.querySelector('canvas').width/innerWidth,
      viewport:innerHeight,hero:document.querySelector('.hero').offsetHeight,
      overflow:document.documentElement.scrollWidth-innerWidth,
      quality:document.querySelector('.hero').dataset.quality,transitions:window['transitions'],
      poster:document.querySelector('.hero img').currentSrc,
    })));
    assert.equal(row.overflow,0);
    assert.equal(row.viewport,row.hero);
    assert.equal(row.transitions.filter(([s])=>s==='playing').length,1);
    await page.evaluate(()=>scrollTo({top:innerHeight*.67,behavior:'instant'}));
    await page.waitForTimeout(300);
    await shot('studio');
    await page.close();
    const w=width<800?230:454,h=Math.round(w*height/width);
    const tiles=await Promise.all(frames.map(async (name,i)=>({
      input:await sharp(dir+'/'+name+'.png').resize(w,h).png().toBuffer(),
      left:(i%(width<800?7:4))*w,top:Math.floor(i/(width<800?7:4))*h
    })));
    await sharp({create:{width:w*(width<800?7:4),height:h*(width<800?1:2),channels:3,background:'#171717'}})
      .composite(tiles).png().toFile(dir+'/overview.png');
    console.log(width,row.quality,row.errors);
    await writeFile(root+'/views.json',JSON.stringify(rows,null,2));
    assert.deepEqual(row.errors,[]);
  }
} finally {await browser.close()}
