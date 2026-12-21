import {readFile, readdir, writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {heroConfig,selectQuality} from '../src/lib/hero-config.ts';
import {verifyInstitutional} from './verify-institutional.mjs';

const dir='backups/architectural-genesis-08/';
const snapshot=JSON.parse(await readFile(dir+'snapshot.json','utf8'));
const digest=async path=>createHash('sha256').update(await readFile(path)).digest('hex').toUpperCase();
const changed=[];
for(const item of snapshot) {
  const path=item.path.replaceAll('\\','/');
  assert.equal(await digest(dir+path+'.bak'),item.sha256,path);
  if(await digest(path)!==item.sha256) changed.push(path);
}
const allowed=[
  'scripts/check-construction.mjs','scripts/check-residence.mjs',
  'src/components/sections/Hero.astro','src/lib/site-interactions.ts','src/styles/site.scss',
  'src/components/three/ResidenceCanvas.tsx','src/components/three/ResidencePerformance.tsx'
];
assert.deepEqual(changed.filter(path=>!allowed.includes(path)),[]);
assert.ok(heroConfig.duration>0);
assert.equal(selectQuality(2,8,1000,false),'lite');
assert.equal(selectQuality(6,4,1000,false),'balanced');
assert.equal(selectQuality(12,8,1200000,true),'high');
assert.equal(selectQuality(12,8,1200000,false),'ultra');
const html=await readFile('dist/index.html','utf8');
assert.equal(html.match(/<h1\b/g)?.length,1);
assert.doesNotMatch(html,/ResidenceViewer|ResidenceCanvas|Performance Engineering|hero-wire/);
const posters=[...new Set(html.match(/genesis-[a-z0-9]+\.webp/g))];
assert.equal(posters.length,6);
for(const name of posters) assert.ok((await readFile('dist/images/hero/'+name)).length<120000);
for(const name of await readdir('dist/_astro')){
  if(name.endsWith('.js'))assert.doesNotMatch(await readFile('dist/_astro/'+name,'utf8'),/Performance Engineering|__verticeCameraQA/);
}
const report={snapshot:snapshot.length,changed,posters,preservation:await verifyInstitutional()};
await writeFile('qa/hero-integration/scope.json',JSON.stringify(report,null,2));
console.log(report);
