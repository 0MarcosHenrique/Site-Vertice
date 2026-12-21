import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

// The original pre-08 interface is still verifiable in the snapshot.
// Check every unrelated rule and interaction directly against the live site.
export async function verifyInstitutional() {
  const archive = 'backups/architectural-genesis-08/';
  const original = JSON.parse((await readFile('qa/refinement/institutional-before.json','utf8')).replace(/^\uFEFF/,''));
  const hero = 'src/components/sections/Hero.astro';
  const styles = 'src/styles/site.scss';
  const interactions = 'src/lib/site-interactions.ts';
  const preservedCSS = s => s.replace(/\/\/ Only the opening[\s\S]*?(?=\.section-pad \{)/,'')
    .split(/\r?\n/).filter(l=>!l.includes('.hero-')&&!l.startsWith('.skip-intro')).join('\n').trim();
  for (const file of original) {
    const path = file.Path.replaceAll('\\','/').slice(file.Path.lastIndexOf('src'));
    const source = [hero,styles].includes(path) ? archive+path+'.bak' : path;
    const bytes = await readFile(source);
    assert.equal(createHash('sha256').update(bytes).digest('hex').toUpperCase(), file.Hash, source);
    if (path===styles) assert.equal(preservedCSS(await readFile(path,'utf8')),preservedCSS(bytes.toString()));
  }
  const normalize = s => s.replaceAll('\r','').trim();
  const before = normalize(await readFile(archive+interactions+'.bak','utf8'));
  assert.equal(normalize(await readFile(interactions,'utf8')),
    before.replace('let introPlayed = false;\n','').replace(/const hero =[\s\S]*?  mm.revert\(\); /,'return () => {\n  '));
  return 'Pre-08 Hero archived, non-Hero institutional files, rules and interactions preserved';
}
