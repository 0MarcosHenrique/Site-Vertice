import {readFile, readdir, writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {heroConfig,selectQuality} from '../src/lib/hero-config.ts';
import {materializationDuration} from '../src/lib/three/residence-materialization.ts';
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
// Freeze the archived 3D engine, geometry and finishes. The later approved UI
// redesigns are verified by current contracts and complementary browser QA.
const presentationAdapters=['src/components/three/ResidenceCanvas.tsx','src/components/three/ResidencePerformance.tsx'];
assert.deepEqual(changed.filter(path=>/^src\/(lib\/three|components\/three)\//.test(path)&&!presentationAdapters.includes(path)),[]);
assert.equal(materializationDuration,13,'Shared logical clock and laboratory retain 13 seconds');
assert.equal(materializationDuration/heroConfig.duration,1.5,'Hero-only playback speed');
const heroScene=await readFile('src/components/three/HeroScene.tsx','utf8');
assert.ok(heroScene.includes('value?.speed(materializationDuration / config.duration)'));
for(const component of ['ResidenceCinematic','ResidenceArchitecturalEnvironment','ResidenceArtDirection','Projection']) {
  assert.ok(heroScene.includes(`<${component} clock={clock}`),`${component} shares the Hero clock`);
}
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
  if(name.endsWith('.js'))assert.doesNotMatch(await readFile('dist/_astro/'+name,'utf8'),/Performance Engineering|__verticeCameraQA|__verticePublicStudyQA/);
}
const study=await readFile('dist/estudo-residencia/index.html','utf8');
assert.doesNotMatch(study,/Ferramentas de desenvolvimento/); assert.match(study,/Voltar ao site/);
const report={snapshot:snapshot.length,changed,posters,preservation:await verifyInstitutional()};
await writeFile('qa/hero-integration/scope.json',JSON.stringify(report,null,2));
console.log(report);
