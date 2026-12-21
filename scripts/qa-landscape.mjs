import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const tag=process.argv[2];
assert.ok(['before','after'].includes(tag));
const dir='qa/landscape-refinement/'+tag;
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 // The previous Hero used the same environment without the planting decorator.
 // Reproduce it in this test page without exchanging files in the working tree.
 if(tag==='before') await page.route('**/src/lib/three/landscape-refinement.ts*',route=>
   route.fulfill({contentType:'text/javascript',body:'export const refinePlanting = () => () => {}'}));
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('http://127.0.0.1:4321/');
 await page.addStyleTag({content:'astro-dev-toolbar{display:none!important}'});
 await page.waitForSelector('.hero[data-state="playing"]',{timeout:60000});
 await page.waitForTimeout(9800);
 await page.screenshot({path:dir+'/reveal.png'});
 await page.waitForSelector('.hero[data-state="complete"]');
 const data=await page.evaluate(async()=>{
   const url=performance.getEntriesByType('resource').find(e=>e.name.includes('react-three_fiber')).name;
   const {store}=(await import(url))._roots.get(document.querySelector('canvas'));
   const {gl,scene,camera,invalidate}=store.getState();
   const env=scene.getObjectByName('architectural-environment');
   const geometries=new Set(),materials=new Set();
   let triangles=0,batches=0;
   env.traverse(o=>{if(o.geometry){geometries.add(o.geometry);materials.add(o.material);if(o.customDepthMaterial)materials.add(o.customDepthMaterial);
     if(o.visible){batches++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)}
   }});
   const rock=env.getObjectByName('environment-minerals-1');
   const center=Array.from(rock.instanceMatrix.array.slice(12,15));
   window['landscapeView']=(pos,target)=>{
     const c=camera.clone();c.clearViewOffset();c.zoom=1;c.fov=35;c.position.set(...pos);c.lookAt(...target);c.updateProjectionMatrix();c.updateMatrixWorld();
     // Render the existing scene through a temporary camera on an actual browser frame.
     const previous=gl.render;
     gl.render=function(s,cam){previous.call(gl,s,s===scene?c:cam);};
     invalidate();
     requestAnimationFrame(()=>requestAnimationFrame(()=>{gl.render=previous}));
   };
   const stats={geometries:geometries.size,materials:materials.size,triangles,batches,drawCalls:gl.info.render.calls,center};
   // Repeated final frames measure the same scene, viewport and time on both runs.
   const intervals=[];
   await new Promise(resolve=>{let last=0;function frame(t){if(last)intervals.push(t-last);last=t;invalidate();if(intervals.length<100)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)});
   intervals.sort((a,b)=>a-b);return {...stats,p50:intervals[49],p95:intervals[94]};
 });
 const shot=async name=>{await page.waitForTimeout(220);await page.screenshot({path:dir+'/'+name+'.png'})};
 await shot('hero');
 const [x,,z]=tag==='before'?data.center:JSON.parse(await readFile('qa/landscape-refinement/before/metrics.json','utf8')).center;
 for(const [name,pos,target] of [['front',[1,4,31],[0,3.9,0]],['left',[-14,5,26],[0,3.6,1]],['grass',[1.2,1.15,12.6],[-.24,.25,10.5]],['stones',[x+.9,.68,z+1.2],[x,.11,z]]]){
   await page.evaluate(([p,t])=>window['landscapeView'](p,t),[pos,target]);await shot(name);
 }
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(550);await shot('mobile');
 console.log(data,errors);await writeFile(dir+'/metrics.json',JSON.stringify({...data,errors},null,2));assert.deepEqual(errors,[]);
} finally {await browser.close()}
