// Uses an existing Playwright installation; no project dependency is required.
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.QA_URL || 'http://127.0.0.1:4322';
await mkdir('qa', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { environment: 'Chrome headless / Windows / local production preview', widths: [], checks: [], errors: [], failedResponses: [] };
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) report.failedResponses.push(`${response.status()} ${response.url()}`); });
  await page.goto(base);
  await page.waitForTimeout(2400);
  for (const width of [360, 390, 430, 768, 1024, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 1000 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    assert.equal(overflow, false, `Overflow at ${width}`);
    assert.equal(await page.locator('h1').count(), 1);
    await page.screenshot({ path: `qa/home-${width}.png`, fullPage: true });
    report.widths.push({ width, overflow });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Menu', exact: false }).click();
  assert.equal(await page.locator('dialog').evaluate(d => d.open), true);
  await page.screenshot({ path: 'qa/menu-mobile.png' });
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog').evaluate(d => d.open), false);
  assert.equal(await page.locator('.menu-toggle').evaluate(el => el === document.activeElement), true);
  await page.locator('.menu-toggle').click();
  await page.locator('dialog').getByRole('link', { name: /Projetos/ }).click();
  assert.equal(await page.locator('dialog').evaluate(d => d.open), false);
  assert.equal(await page.locator('#projetos').evaluate(el => el === document.activeElement), true);
  report.checks.push('Mobile dialog: open, Escape, focus return, anchor close and target focus');
  for (const [id, label] of [['residential', 'Arquitetura residencial'], ['interiors', 'Interiores'], ['construction', 'Construção']]) {
    await page.locator('.project-filters').getByRole('button', { name: label, exact: true }).click();
    assert.equal(await page.locator('[data-project]:visible').count(), 1);
    assert.equal(await page.locator(`[data-project="${id}"]`).isVisible(), true);
  }
  await page.getByRole('button', { name: 'Todas', exact: true }).click();
  assert.equal(await page.locator('[data-project]:visible').count(), 3);
  report.checks.push('All project category filters');
  for (const label of ['Construção', 'Interiores', 'Arquitetura']) {
    await page.locator('summary').filter({ hasText: label }).click();
    assert.equal(await page.locator('details[open]').count(), 1);
  }
  assert.equal(await page.getByRole('button', { name: /Iniciar um projeto/ }).isDisabled(), true);
  assert.equal(await page.locator('.media-placeholder').count(), 10);
  report.checks.push('Native specialty accordions, ten pending media assets, contact disabled');
  const anchorProblems = await page.evaluate(() => Array.from(document.querySelectorAll('a[href^="#"]')).filter(a => !document.querySelector(a.getAttribute('href'))).map(a => a.outerHTML));
  assert.deepEqual(anchorProblems, []);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base);
  assert.equal(await page.locator('.skip-intro').isVisible(), false);
  assert.equal(await page.locator('.hero-wire').evaluate(el => getComputedStyle(el).visibility), 'hidden');
  report.checks.push('Reduced motion static hero and valid anchor targets');
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const staticPage = await nojs.newPage();
  await staticPage.goto(base);
  assert.equal(await staticPage.locator('.hero-photo').isVisible(), true);
  assert.equal(await staticPage.locator('.desktop-nav').isVisible(), true);
  assert.equal(await staticPage.locator('[data-project]:visible').count(), 3);
  await staticPage.locator('summary').filter({ hasText: 'Interiores' }).click();
  assert.equal(await staticPage.locator('details[open]').count(), 1);
  await staticPage.screenshot({ path: 'qa/no-js-mobile.png', fullPage: true });
  await nojs.close();
  report.checks.push('No JavaScript: content, navigation, gallery and specialties usable');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/estudo-residencia/`);
  await page.waitForSelector('astro-island:not([ssr])');
  await page.getByRole('button', { name: 'Abrir cena 3D' }).click();
  await page.waitForSelector('canvas');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'qa/3d-after-solid.png', fullPage: true });
  await page.getByRole('button', { name: 'Wireframe', exact: true }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'qa/3d-after-wireframe.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Restaurar câmera' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'qa/3d-mobile.png', fullPage: true });
  await page.locator('canvas').evaluate(canvas => canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
  await page.waitForSelector('canvas', { state: 'detached' });
  assert.equal(await page.getByText(/contexto WebGL foi interrompido/).isVisible(), true);
  report.checks.push('3D solid/wireframe, resize, camera reset, simulated context-loss event fallback');
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Abrir cena 3D' }).click();
    await page.waitForSelector('canvas');
    await page.getByRole('button', { name: 'Encerrar 3D' }).click();
    assert.equal(await page.locator('canvas').count(), 0);
  }
  report.checks.push('Three mount/unmount cycles; no canvas remains');
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.failedResponses, []);
} finally {
  await writeFile('qa/results.json', JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(JSON.stringify(report, null, 2));
