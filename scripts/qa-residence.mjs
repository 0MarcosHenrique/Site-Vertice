// Uses an existing Playwright installation; no new project dependency.
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.QA_URL || 'http://127.0.0.1:4321';
const report = { environment: 'Chrome headless / Windows', url: base, checks: [], viewports: [], errors: [], failedResponses: [] };
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  await page.addInitScript(() => {
    window.__drawCount = 0;
    for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const original = WebGL2RenderingContext.prototype[name];
      WebGL2RenderingContext.prototype[name] = function (...args) { window.__drawCount++; return original.apply(this, args); };
    }
  });
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') report.errors.push(msg.text()); });
  page.on('response', response => { if (response.status() >= 400) report.failedResponses.push(`${response.status()} ${response.url()}`); });
  await page.goto(`${base}/estudo-residencia/?tecnico=1`);
  await page.waitForSelector('astro-island:not([ssr])');
  assert.equal(await page.locator('canvas').count(), 0);
  assert.equal(await page.evaluate(() => performance.getEntriesByType('resource').some(entry => entry.name.includes('ResidenceCanvas'))), false);
  report.checks.push('3D renderer is not requested before opening the scene');
  await page.getByRole('button', { name: 'Abrir cena 3D' }).click();
  const canvas = page.locator('canvas');
  await canvas.waitFor(); await page.waitForTimeout(1200);
  const hashCanvas = async () => createHash('sha256').update(await canvas.screenshot()).digest('hex');
  const views = [['Frontal', 'front'], ['3/4 esquerda', 'left'], ['3/4 direita', 'right'], ['Lateral', 'side'], ['Superior', 'top']];
  const screenshots = new Set();
  for (const [name, file] of views) {
    await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(250);
    const buffer = await canvas.screenshot({ path: `qa/refinement/after-${file}.png` });
    screenshots.add(createHash('sha256').update(buffer).digest('hex'));
    assert.equal(await page.getByRole('button', { name, exact: true }).getAttribute('aria-pressed'), 'true');
  }
  assert.equal(screenshots.size, views.length);
  report.checks.push('Five distinct camera views, with active-button state');
  await page.getByRole('button', { name: 'Frontal', exact: true }).click(); await page.waitForTimeout(200);
  const front = await hashCanvas();
  await page.getByRole('button', { name: 'Wireframe', exact: true }).focus();
  await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  assert.equal(await page.getByRole('button', { name: 'Wireframe', exact: true }).getAttribute('aria-pressed'), 'true');
  assert.notEqual(front, await hashCanvas());
  await canvas.screenshot({ path: 'qa/refinement/after-wireframe.png' });
  await page.getByRole('button', { name: 'Sólido', exact: true }).click();
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 100, box.y + box.height / 2 + 25, { steps: 12 }); await page.mouse.up();
  await page.waitForTimeout(200);
  assert.notEqual(front, await hashCanvas(), 'Orbit must rotate geometry');
  const rotated = await hashCanvas(); await page.mouse.wheel(0, -250); await page.waitForTimeout(200);
  assert.notEqual(rotated, await hashCanvas(), 'Wheel must zoom');
  await page.getByRole('button', { name: 'Restaurar câmera' }).click(); await page.waitForTimeout(300);
  assert.equal(front, await hashCanvas(), 'Reset must restore the same front frame');
  report.checks.push('Solid/wireframe, keyboard activation, drag orbit, wheel zoom and exact camera reset');
  const idleStart = await page.evaluate(() => window.__drawCount); await page.waitForTimeout(500);
  assert.equal(idleStart, await page.evaluate(() => window.__drawCount), 'Demand loop must stop rendering when idle');
  report.checks.push('No extra GPU draw calls during 500 ms at rest');
  for (const width of [360, 430, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
    await page.getByRole('button', { name: 'Restaurar câmera' }).click(); await page.waitForTimeout(250);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    assert.equal(overflow, false, `Overflow at ${width}`);
    assert.ok((await canvas.boundingBox()).width > 0);
    await page.screenshot({ path: `qa/refinement/study-${width}.png`, fullPage: true });
    report.viewports.push({ width, overflow });
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: '3/4 direita' }).click(); await page.waitForTimeout(300);
  const reducedStart = await page.evaluate(() => window.__drawCount); await page.waitForTimeout(200);
  assert.equal(reducedStart, await page.evaluate(() => window.__drawCount));
  await canvas.evaluate(node => node.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await canvas.waitFor({ state: 'detached' });
  assert.equal(await page.getByText(/contexto WebGL foi interrompido/).isVisible(), true);
  report.checks.push('Reduced motion without automatic animation; actual WEBGL_lose_context fallback');
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Abrir cena 3D' }).click(); await canvas.waitFor(); await page.waitForTimeout(250);
    await page.getByRole('button', { name: 'Encerrar 3D' }).click(); assert.equal(await canvas.count(), 0);
  }
  report.checks.push('Three complete open/close cycles after context loss');
  assert.deepEqual(report.errors, []); assert.deepEqual(report.failedResponses, []);
} finally { await browser.close(); await writeFile('qa/refinement/browser-check.json', JSON.stringify(report, null, 2)); }
const disabled = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-webgl'] });
try {
  const page = await disabled.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${base}/estudo-residencia/?tecnico=1`); await page.waitForSelector('astro-island:not([ssr])');
  await page.getByRole('button', { name: 'Abrir cena 3D' }).click();
  await page.getByText('WebGL indisponível neste dispositivo.').waitFor();
  assert.equal(await page.locator('canvas').count(), 0);
  assert.equal(await page.getByAltText(/Imagem de referência conceitual/).isVisible(), true);
  report.checks.push('Disabled WebGL: accessible image fallback');
} finally { await disabled.close(); await writeFile('qa/refinement/browser-check.json', JSON.stringify(report, null, 2)); }
console.log(JSON.stringify(report, null, 2));
