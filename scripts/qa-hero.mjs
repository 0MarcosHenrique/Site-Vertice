import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({channel:'chrome'});
const prod='http://127.0.0.1:4322/',dev='http://127.0.0.1:4321/';
const dir='qa/hero-integration/';
const report={passed:[],errors:[],warnings:new Set()};
const save=()=>writeFile(dir+'lifecycle.json',JSON.stringify({...report,warnings:[...report.warnings]},null,2));
async function check(name,fn,options={}) {
  const page=await browser.newPage({viewport:{width:1366,height:768},...options});
  page.setDefaultTimeout(15000);
  const requests=[];
  page.on('request',req=>requests.push(req.url()));
  page.on('pageerror',e=>report.errors.push([name,e.message]));
  page.on('console',m=>{
    if(m.type()==='warning')report.warnings.add(m.text().slice(0,280));
    if(m.type()==='error')report.errors.push([name,m.text().slice(0,350)]);
  });
  const state=s=>page.waitForSelector('.hero[data-state="'+s+'"]');
  const shot=id=>page.screenshot({path:dir+id+'.png'});
  const skip=page.locator('.skip-intro');
  const idle=async()=>{
    await page.waitForTimeout(300);
    const draws=await page.evaluate(()=>window['draws']);
    assert.ok(draws>0);
    await page.waitForTimeout(500);
    assert.equal(await page.evaluate(()=>window['draws']),draws);
  };
  await page.addInitScript(()=>{
    window['draws']=0;
    const p=WebGL2RenderingContext.prototype;
    for(const key of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
      const fn=p[key];
      p[key]=function(...args){window['draws']++;return fn.apply(this,args)};
    }
  });
  try {
    await fn({page,requests,state,shot,skip,idle});
    if(!name.startsWith('lab')) {
      assert.equal(await page.locator('.hero h1').count(),1);
      assert.equal(await page.locator('.hero :is(select,input,fieldset)').count(),0);
      assert.ok(requests.every(s=>!/Residence(Viewer|Canvas|Diagnostics)|OrbitControls/.test(s)));
    }
    report.passed.push(name);
    console.log('OK',name);
  }finally {await page.close();await save()}
}
const mobile={viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2};
const noScene=async({page,requests,skip})=>{
  assert.ok(await skip.isHidden());
  assert.equal(await page.locator('.hero canvas').count(),0);
  assert.ok(requests.every(s=>!/HeroScene|\.hdr|residence\/.*webp/.test(s)));
  await page.locator('.hero img').evaluate(img=>img.decode());
};
try {
  await check('reduced',async ctx=>{
    await ctx.page.goto(prod);await ctx.state('complete');await noScene(ctx);await ctx.shot('reduced');
  },{reducedMotion:'reduce'});
  await check('no WebGL',async ctx=>{
    await ctx.page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:get.call(this,t,...a)}});
    await ctx.page.goto(prod);await ctx.state('fallback');await noScene(ctx);await ctx.shot('fallback');
  },mobile);
  await check('no JavaScript',async ctx=>{
    await ctx.page.goto(prod);await ctx.state('poster');await noScene(ctx);await ctx.shot('no-js');
  },{javaScriptEnabled:false,...mobile});
  await check('delayed HDR and early skip',async({page,state,skip,shot})=>{
    let unblock;
    const pending=new Promise(resolve=>unblock=resolve);
    await page.route('**/*.hdr',async route=>{await pending;await route.continue().catch(()=>{})});
    const hdr=page.waitForRequest('**/*.hdr');
    await page.goto(prod,{waitUntil:'domcontentloaded'});
    await hdr;await page.waitForTimeout(2100);
    await state('loading');await shot('slow');
    await skip.click();await state('complete');unblock();
    await page.waitForTimeout(600);
    assert.equal(await page.locator('.hero canvas').count(),0);
    await page.locator('.desktop-nav a[href="#projetos"]').click();
    await page.waitForURL('**/#projetos');
  });
  await check('pause, resume, skip and single play',async({page,state,skip,idle})=>{
    await page.goto(prod);await state('playing');
    await page.waitForTimeout(1650);
    const off=()=>page.evaluate(()=>scrollTo({top:innerHeight+200,behavior:'instant'}));
    const back=()=>page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await off();await state('paused');await idle();
    await back();await state('playing');
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))});
    await state('paused');await idle();
    await page.evaluate(()=>{Reflect.deleteProperty(document,'hidden');document.dispatchEvent(new Event('visibilitychange'))});
    await state('playing');
    await skip.focus();await page.keyboard.press('Enter');await state('complete');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'inicio');
    await off();await back();await page.waitForTimeout(550);
    assert.equal(await page.locator('.hero').getAttribute('data-state'),'complete');
    await idle();
    await page.locator('.desktop-nav a[href="#estudio"]').focus();
    await page.keyboard.press('Enter');await page.waitForURL('**/#estudio');
    await page.waitForTimeout(1150);
    assert.ok(await page.locator('#estudio').evaluate(el=>Math.abs(el.getBoundingClientRect().top-112)<3));
    await page.locator('.desktop-nav a[href="#projetos"]').click();
    await page.waitForURL('**/#projetos');
    assert.equal(await page.locator('.project-panel').count(),3);
    assert.equal(await page.locator('.hero').getAttribute('data-state'),'complete');
  });
  await check('mobile menu and navigation',async({page,state,shot,idle})=>{
    await page.goto(prod);await state('playing');
    const menu=page.locator('.menu-toggle');
    await menu.click();await state('paused');await idle();await shot('menu');
    await page.keyboard.press('Escape');await state('playing');
    await menu.click();
    await page.locator('#mobile-menu a[href="#estudio"]').click();
    await page.waitForURL('**/#estudio');
    await page.waitForTimeout(1200);
    assert.equal(await menu.getAttribute('aria-expanded'),'false');
    assert.ok(await page.locator('#estudio').evaluate(el=>el.getBoundingClientRect().top<120));
    await state('paused');await idle();await shot('mobile-studio');
    await page.locator('.site-header .wordmark').click();
    await page.waitForURL('**/#inicio');await state('playing');
    await page.emulateMedia({reducedMotion:'reduce'});await state('complete');
    await page.waitForTimeout(400);assert.equal(await page.locator('.hero canvas').count(),0);
  },mobile);
  for(const [threads,profile] of [[2,'lite'],[4,'balanced']]){
    await check(profile,async({page,state,skip,shot})=>{
      await page.addInitScript(n=>Object.defineProperty(navigator,'hardwareConcurrency',{value:n}),threads);
      await page.goto(prod);await state('playing');
      assert.equal(await page.locator('.hero').getAttribute('data-quality'),profile);
      await skip.click();await state('complete');await page.waitForTimeout(500);await shot(profile);
    },mobile);
  }
  await check('context recovery',async({page,state,shot,skip})=>{
    await page.goto(prod);await state('playing');await page.waitForTimeout(2500);
    const loss=()=>page.locator('.hero canvas').evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await loss();await state('error');await shot('context-loss');
    await state('playing');await page.waitForTimeout(800);await shot('context-recovered');
    assert.ok(await skip.isVisible());
    await loss();await state('fallback');await page.waitForTimeout(300);
    assert.equal(await page.locator('.hero canvas').count(),0);
  });
  await check('left orientation',async({page,state,shot,skip})=>{
    await page.route('**/src/lib/hero-config.ts*',async route=>{
      const response=await route.fetch();
      const code=(await response.text()).replace(/orientation: ["']right["']/,'orientation: "left"');
      assert.ok(code.includes('orientation: "left"'));
      await route.fulfill({response,body:code});
    });
    await page.goto(dev);await state('playing');
    await page.addStyleTag({content:'astro-dev-toolbar{display:none!important}'});
    await skip.click();await state('complete');await page.waitForTimeout(600);await shot('left');
  });
  await check('lab modes',async({page})=>{
    await page.goto(dev+'estudo-residencia/?tecnico=1');
    await page.waitForSelector('astro-island:not([ssr])',{state:'attached'});
    const button=name=>page.getByRole('button',{name,exact:true});
    await button('Abrir cena 3D').click();
    await page.waitForSelector('canvas');
    await page.waitForTimeout(1000);
    report.labModes=[];
    for(const name of ['Sólido','Wireframe','Combinado',...['Linhas','Construção','Materialização','Cinematic Rendering','Environment','Camera Choreography','Final Art Direction','Performance Engineering'].map(id=>'Architectural Genesis — '+id)]) {
      await button(name).evaluate(el=>el.click());
      await page.waitForTimeout(450);
      assert.equal(await button(name).getAttribute('aria-pressed'),'true',name);
      assert.equal(await page.locator('canvas').count(),1);
      report.labModes.push(name);
    }
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('button')).some(el=>el.textContent==='Reproduzir'&&!el.disabled));
    await button('Reproduzir').evaluate(el=>el.click());
    await page.waitForFunction(()=>window['__verticeCameraQA']().time>1);
  });
  assert.deepEqual(report.errors,[]);
} finally {await browser.close()}
