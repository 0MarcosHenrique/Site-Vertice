import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.QA_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = {};
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.addInitScript(() => {
    window.__metrics = { cls: 0, lcp: 0 };
    new PerformanceObserver(list => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__metrics.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver(list => { for (const e of list.getEntries()) window.__metrics.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  await page.goto(base);
  results.introStarted = await page.locator('.skip-intro').isVisible();
  if (results.introStarted) {
    await page.waitForTimeout(650);
    await page.screenshot({ path: 'qa/hero-intermediate.png' });
    await page.locator('.skip-intro').click();
    assert.equal(await page.locator('.skip-intro').isVisible(), false);
  }
  await page.waitForTimeout(2300);
  await page.screenshot({ path: 'qa/hero-final.png' });
  results.desktopLab = await page.evaluate(() => window.__metrics);
  results.resources = await page.evaluate(() => performance.getEntriesByType('resource').map(r => ({ name: new URL(r.name).pathname, bytes: r.encodedBodySize })));
  assert.equal(results.resources.some(r => /Residence|client\./.test(r.name)), false);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await page.waitForTimeout(2300);
  results.mobileLab = await page.evaluate(() => window.__metrics);
  await page.locator('.menu-toggle').click();
  for (let i = 0; i < 9; i++) { await page.keyboard.press('Tab'); assert.equal(await page.evaluate(() => !!document.activeElement.closest('dialog')), true); }
  await page.keyboard.press('Escape');
  results.menuFocusTrap = true;
  const slow = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await slow.route('**/images/hero/**', async route => { await new Promise(r => setTimeout(r, 2500)); await route.continue(); });
  await slow.goto(base, { waitUntil: 'domcontentloaded' });
  assert.equal(await slow.locator('h1').isVisible(), true);
  assert.equal(await slow.getByRole('link', { name: /Explorar projetos/ }).isVisible(), true);
  await slow.waitForLoadState('load');
  assert.equal(await slow.locator('.skip-intro').isVisible(), false);
  await slow.screenshot({ path: 'qa/slow-mobile.png' });
  results.delayedMedia = 'Text and CTA available before images; intro skipped after 2.5s image delay';
  await slow.close();
} finally { await browser.close(); }
const noGL = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-webgl'] });
try {
  const page = await noGL.newPage();
  await page.goto(base);
  assert.equal(await page.locator('.hero-photo').isVisible(), true);
  await page.goto(`${base}/estudo-residencia/?tecnico=1`);
  await page.waitForSelector('astro-island:not([ssr])');
  await page.getByRole('button', { name: 'Abrir cena 3D' }).click();
  await page.getByText('WebGL indisponível neste dispositivo.').waitFor();
  await page.screenshot({ path: 'qa/webgl-unavailable.png', fullPage: true });
  results.webglDisabled = 'Static homepage and study fallback displayed';
} finally { await noGL.close(); }
await writeFile('qa/states.json', JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
