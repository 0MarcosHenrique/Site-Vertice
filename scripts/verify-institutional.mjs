import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {site, media, projects, specialties} from '../src/data/site.ts';

const digest = bytes => createHash('sha256').update(bytes).digest('hex').toUpperCase();

/** Archived bytes remain immutable. Approved later UI changes are protected by
 * current content/navigation contracts and the complementary browser regression.
 */
export async function verifyInstitutional({read = readFile} = {}) {
  const archive = 'backups/architectural-genesis-08/';
  const original = JSON.parse((await read('qa/refinement/institutional-before.json','utf8')).replace(/^\uFEFF/,''));
  for (const file of original) {
    const normalized = file.Path.replaceAll('\\','/');
    const path = normalized.slice(normalized.lastIndexOf('src/'));
    assert.equal(digest(await read(archive+path+'.bak')), file.Hash, `Original archive: ${path}`);
    if (path === 'src/pages/index.astro' || path.endsWith('/.gitkeep')) {
      assert.equal(digest(await read(path)), file.Hash, `Page composition: ${path}`);
    }
  }
  const html = await read('dist/index.html','utf8');
  const idList = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  const ids = new Set(idList);
  assert.equal(ids.size, idList.length, 'No duplicate document IDs');
  const sections = [...html.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(sections, ['inicio','estudio','projetos','especialidades','processo','contato']);
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.match(html, /<html lang="pt-BR"/);
  assert.match(html, /name="robots" content="noindex, nofollow"/);
  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
    const href = match[1];
    assert.ok(href && href !== '#' && !href.startsWith('javascript:'), `Usable link: ${href}`);
    if (href.startsWith('#')) assert.ok(ids.has(href.slice(1)), `Anchor target: ${href}`);
    else if (href.startsWith('/') && !href.startsWith('//')) {
      const path = href.split(/[?#]/)[0];
      await read(`dist${path}${path.endsWith('/') ? 'index.html' : ''}`);
    }
  }
  const nav = html.match(/<nav class="desktop-nav"[\s\S]*?<\/nav>/)?.[0] ?? '';
  assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]),
    ['#estudio','#projetos','#especialidades','#contato'], 'Desktop menu destinations');
  assert.match(html, /class="contact-cta"[^>]*href="#inicio"[^>]*>Voltar ao início/);
  assert.match(html, /class="process-study-link"[^>]*href="\/estudo-residencia\/"/);
  assert.match(html, /id="mobile-menu"/); assert.match(html, /aria-controls="mobile-menu"/);
  assert.match(html, /aria-label="Principal"/);
  const gallery = html.match(/<section id="projetos"[\s\S]*?<\/section>/)?.[0] ?? '';
  const areas = html.match(/<section id="especialidades"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(gallery, /Portfólio em curadoria/); assert.match(gallery, /Imagens conceituais/);
  assert.match(areas, /Imagens conceituais/);
  assert.deepEqual(Object.values(site.contact), [null,null,null,null], 'No invented official channels');
  assert.doesNotMatch(html, /href="(?:mailto:|tel:|https:\/\/wa\.me\/)/);
  assert.deepEqual(projects.map(project => project.id), ['residential','interiors','construction']);
  assert.deepEqual(specialties.map(item => item.title), ['Arquitetura','Construção','Interiores']);
  for (const asset of [media.studio, ...projects.map(p => p.media), ...specialties.map(s => s.media)]) {
    assert.equal(asset.status, 'ready');
    assert.ok(html.includes(asset.path), `Configured image rendered: ${asset.path}`);
    assert.ok(asset.width > 0 && asset.height > 0 && asset.alt.length > 20);
    assert.ok((await read('public'+asset.path)).length > 0);
    if (asset !== media.studio) assert.match(asset.alt, /conceitual/);
  }
  const header = await read('src/components/sections/Header.astro','utf8');
  assert.match(header, /href="#inicio"[^>]*aria-label="VÉRTICE — início"/);
  assert.match(header, /src="\/images\/brand\/vertice-emblema.png" width="1254" height="1254"/);
  assert.equal(digest(await read('public/images/brand/vertice-emblema.png')),
    '64650B7BF9B69517B3F3F3B8636EA0F457A3B8F67D1BD1AEF7F6247848BC0518', 'Preserve the approved emblem currently in use');
  const interactions = await read('src/lib/site-interactions.ts','utf8');
  for (const name of ['Header','Studio','Projects','Specialties','Process','Contact']) {
    assert.ok(interactions.includes(`initialize${name}(signal)`), `Initialize ${name}`);
    assert.ok(interactions.includes(`dispose${name}()`), `Dispose ${name}`);
  }
  assert.ok(interactions.includes('listeners.abort()'));
  assert.match(interactions, /pagehide/); assert.match(interactions, /pageshow/);
  const styles = await read('src/styles/site.scss','utf8');
  assert.match(styles, /prefers-reduced-motion:\s*reduce/); assert.match(styles, /focus-visible/);
  return 'Original pre-08 archive intact; current section order, links, conceptual content, images, logo, accessibility hooks and cleanup verified';
}
