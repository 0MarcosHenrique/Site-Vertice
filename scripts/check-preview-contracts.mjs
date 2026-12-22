import assert from 'node:assert/strict';
import {readFile, writeFile} from 'node:fs/promises';
import {verifyInstitutional} from './verify-institutional.mjs';

// In-memory mutations prove the replacement guarantees reject real regressions.
// No project files or archived snapshots are changed by these negative cases.
await verifyInstitutional();
const html = 'dist/index.html';
const cases = [
  ['missing anchor', html, text => text.replace('href="#estudio"', 'href="#missing"')],
  ['duplicate ID', html, text => text.replace('id="estudio"', 'id="inicio"')],
  ['unlabelled conceptual images', html, text => text.replaceAll('Imagens conceituais', 'Galeria')],
  ['invented contact', html, text => text.replace('href="#inicio"', 'href="mailto:inventado@example.com"')],
  ['missing final return', html, text => text.replace('class="contact-cta"', 'class="removed-cta"')],
  ['wrong image', html, text => text.replaceAll('/images/projects/vertice-arquitetura.webp', '/images/projects/wrong.webp')],
  ['missing cleanup', 'src/lib/site-interactions.ts', text => text.replace('listeners.abort()', 'removedCleanup()')],
  ['missing reduced motion', 'src/styles/site.scss', text => text.replaceAll('prefers-reduced-motion', 'removed-motion-preference')],
  ['changed logo', 'public/images/brand/vertice-emblema.png', bytes => { const changed = Buffer.from(bytes); changed[0] ^= 1; return changed; }],
  ['corrupt archive', 'backups/architectural-genesis-08/src/pages/index.astro.bak', bytes => Buffer.concat([bytes, Buffer.from('changed')])],
];
const passed = [];
for (const [name, target, mutate] of cases) {
  await assert.rejects(() => verifyInstitutional({read: async (path, encoding) => {
    const contents = await readFile(path, encoding);
    return path === target ? mutate(contents) : contents;
  }}), error => error.code === 'ERR_ASSERTION' || error.code === 'ENOENT', name);
  passed.push(name);
}
await writeFile('qa/preview-readiness/negative-contracts.json', JSON.stringify({passed}, null, 2));
console.log('OK: baseline valid; rejected', passed.length, 'in-memory regressions');
