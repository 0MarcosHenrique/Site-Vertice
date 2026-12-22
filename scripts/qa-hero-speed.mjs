import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const baseline = process.argv.includes('--baseline');
const expected = baseline ? 13000 : 13000 / 1.5;
const dir = 'qa/hero-speed/';
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const report = { browser: browser.version(), expectedMs: expected, cases: [] };
const mobile = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };

async function run(name, options = {}, action = 'play') {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, ...options });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    const events = window.heroSpeedEvents = [];
    new MutationObserver(records => {
      for (const { target } of records) if (target.id === 'inicio') {
        const state = target.dataset.state;
        if (events.at(-1)?.state !== state) events.push({ state, at: performance.now() });
      }
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-state'] });
    window.heroSpeedDraws = 0;
    for (const key of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const original = WebGL2RenderingContext.prototype[key];
      WebGL2RenderingContext.prototype[key] = function (...args) {
        window.heroSpeedDraws++;
        return original.apply(this, args);
      };
    }
  });
  const state = value => page.waitForSelector(`.hero[data-state="${value}"]`, { timeout: 45000 });
  try {
    await page.goto('http://127.0.0.1:4322/');
    if (action !== 'reduced') {
      await state('playing');
      if (action === 'skip') {
        await page.waitForTimeout(750);
        await page.locator('.skip-intro').focus();
        await page.keyboard.press('Enter');
        await state('complete');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'inicio');
      } else if (action === 'visibility') {
        await page.waitForTimeout(1200);
        await page.evaluate(() => {
          Object.defineProperty(document, 'hidden', { configurable: true, value: true });
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await state('paused');
        await page.waitForTimeout(300);
        const draws = await page.evaluate(() => window.heroSpeedDraws);
        await page.waitForTimeout(900);
        assert.equal(await page.evaluate(() => window.heroSpeedDraws), draws, 'No rendering while hidden');
        await page.evaluate(() => {
          Reflect.deleteProperty(document, 'hidden');
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await state('playing');
      }
    }
    await state('complete');
    await page.waitForTimeout(650);
    assert.equal(await page.locator('.hero').getAttribute('data-state'), 'complete');
    assert.ok(await page.locator('.skip-intro').isHidden());
    if (action === 'reduced') {
      assert.equal(await page.locator('.hero canvas').count(), 0);
      await page.locator('.hero img').evaluate(img => img.decode());
      assert.ok((await page.evaluate(() => window.heroSpeedEvents)).every(event => event.state !== 'playing'));
    } else {
      assert.equal(await page.locator('.hero canvas').count(), 1);
      const draws = await page.evaluate(() => window.heroSpeedDraws);
      await page.waitForTimeout(350);
      assert.equal(await page.evaluate(() => window.heroSpeedDraws), draws, 'Final scene stays idle');
    }
    const events = await page.evaluate(() => window.heroSpeedEvents);
    const activeMs = events.reduce((sum, event, index) => sum +
      (event.state === 'playing' ? events[index + 1].at - event.at : 0), 0);
    if (action === 'play' || action === 'visibility') {
      assert.ok(Math.abs(activeMs - expected) < 500, `${name}: ${activeMs} ms, expected ${expected} ms`);
    }
    const image = `${dir}${baseline ? 'before-' : ''}${name}.png`;
    await page.locator('.hero').screenshot({ path: image });
    const result = { name, action, activeMs, events, errors, image };
    if (action === 'play') {
      const canvas = `${dir}${baseline ? 'before-' : ''}${name}-canvas.png`;
      await page.locator('.hero canvas').screenshot({ path: canvas });
      if (!baseline) {
        const before = await sharp(await readFile(`${dir}before-${name}-canvas.png`)).removeAlpha().raw().toBuffer();
        const after = await sharp(await readFile(canvas)).removeAlpha().raw().toBuffer();
        assert.equal(after.length, before.length);
        result.meanPixelDifference = after.reduce((sum, byte, index) => sum + Math.abs(byte - before[index]), 0) / after.length;
        assert.ok(result.meanPixelDifference < 1, 'Final appearance preserved (< 1/255 mean pixel difference)');
      }
    }
    assert.deepEqual(errors, []);
    report.cases.push(result);
    console.log(name, JSON.stringify({ activeMs, meanPixelDifference: result.meanPixelDifference }));
  } finally {
    await page.close();
  }
}

try {
  await run('desktop');
  await run('mobile', mobile);
  if (!baseline) {
    for (const [name, options] of [['desktop', {}], ['mobile', mobile]]) {
      await run(`${name}-skip`, options, 'skip');
      await run(`${name}-reduced`, { ...options, reducedMotion: 'reduce' }, 'reduced');
      await run(`${name}-visibility`, options, 'visibility');
    }
  }
} finally {
  await writeFile(`${dir}${baseline ? 'baseline' : 'results'}.json`, JSON.stringify(report, null, 2));
  await browser.close();
}
