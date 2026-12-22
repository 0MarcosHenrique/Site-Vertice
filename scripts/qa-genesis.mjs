import { createRequire } from 'node:module';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
await mkdir('qa/genesis', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { screenshots: [], checks: [], errors: [], video: null, metrics: null };
try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1 });
  await page.addInitScript(() => {
    const metrics = { draws: 0, bufferUpdates: 0, uploadedBytes: 0 };
    window.__genesisGL = metrics;
    const prototype = WebGL2RenderingContext.prototype;
    for (const method of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const original = prototype[method];
      prototype[method] = function (...args) { metrics.draws++; return original.apply(this, args); };
    }
    for (const method of ['bufferData', 'bufferSubData']) {
      const original = prototype[method];
      prototype[method] = function (...args) {
        metrics.bufferUpdates++;
        const data = args[method === 'bufferSubData' ? 2 : 1];
        metrics.uploadedBytes += typeof data === 'number' ? data : data?.byteLength || 0;
        return original.apply(this, args);
      };
    }
  });
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); });
  await page.goto('http://127.0.0.1:4321/estudo-residencia/?tecnico=1');
  await page.waitForSelector('astro-island:not([ssr])');
  await page.getByRole('button', { name: 'Abrir cena 3D' }).click();
  const canvas = page.locator('canvas');
  await canvas.waitFor();
  await page.getByRole('button', { name: 'Architectural Genesis — Linhas' }).click();
  const slider = page.getByRole('slider', { name: 'Progresso Genesis' });
  await slider.waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Reproduzir' }).waitFor({ state: 'visible' });
  await page.waitForTimeout(400);
  for (const percentage of [0, 25, 50, 75, 100]) {
    await slider.fill(String(percentage / 20));
    await page.waitForTimeout(180);
    const filename = `qa/genesis/lines-${String(percentage).padStart(3, '0')}.png`;
    await canvas.screenshot({ path: filename });
    report.screenshots.push(filename);
    assert.ok(Math.abs(Number(await slider.inputValue()) - percentage / 20) < .02);
  }
  await page.getByRole('button', { name: '− 0,5 s' }).click();
  assert.ok(Number(await slider.inputValue()) < 5);
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  assert.equal(Number(await slider.inputValue()), 0);
  const playbackBefore = await page.evaluate(() => ({ ...window.__genesisGL }));
  const playbackStart = Date.now();
  await page.getByRole('button', { name: 'Reproduzir' }).click();
  await page.waitForTimeout(2000);
  await page.getByRole('button', { name: 'Pausar' }).click();
  const playbackElapsedMs = Date.now() - playbackStart;
  const playbackAfter = await page.evaluate(() => ({ ...window.__genesisGL }));
  const paused = Number(await slider.inputValue());
  assert.ok(paused > 0 && paused < 5);
  await page.waitForTimeout(300);
  assert.ok(Math.abs(Number(await slider.inputValue()) - paused) < .02);
  await page.getByLabel('Velocidade').selectOption('2');
  await page.getByLabel('Representação').selectOption('technical');
  await slider.fill('5');
  await canvas.screenshot({ path: 'qa/genesis/lines-technical.png' });
  await page.getByLabel('Representação').selectOption('cinematic');
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `Overflow at ${width}`);
  }
  report.checks.push('Five browser screenshots', 'seek backward and restart', 'play and pause', 'speed and representation', '360–1440px no horizontal overflow');
  await slider.fill('2.5');
  await page.waitForTimeout(250);
  const before = await page.evaluate(() => ({ ...window.__genesisGL }));
  await slider.fill('3');
  await page.waitForTimeout(250);
  const after = await page.evaluate(() => ({ ...window.__genesisGL }));
  await page.waitForTimeout(500);
  const idle = await page.evaluate(() => ({ ...window.__genesisGL }));
  report.metrics = {
    playbackElapsedMs,
    playbackDrawCalls: playbackAfter.draws - playbackBefore.draws,
    playbackBufferUpdates: playbackAfter.bufferUpdates - playbackBefore.bufferUpdates,
    drawCallsOnSeek: after.draws - before.draws,
    bufferUpdatesOnSeek: after.bufferUpdates - before.bufferUpdates,
    uploadedBytesOnSeek: after.uploadedBytes - before.uploadedBytes,
    drawCallsWhilePaused500ms: idle.draws - after.draws,
    bufferUpdatesWhilePaused500ms: idle.bufferUpdates - after.bufferUpdates,
  };
  await page.getByLabel('Velocidade').selectOption('2');
  let firstFinal;
  for (let repetition = 0; repetition < 2; repetition++) {
    await page.getByRole('button', { name: 'Reiniciar' }).click();
    await page.getByRole('button', { name: 'Reproduzir' }).click();
    await page.waitForFunction(() => Number(document.querySelector('input[aria-label="Progresso Genesis"]')?.value) >= 5, { timeout: 5500 });
    await page.waitForTimeout(120);
    const final = await canvas.screenshot();
    if (firstFinal) assert.ok(final.equals(firstFinal), 'Consecutive plays must produce identical final pixels');
    firstFinal = final;
  }
  report.checks.push('Two consecutive full plays have identical final pixels');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await page.getByRole('button', { name: 'Reproduzir' }).click();
  assert.equal(Number(await slider.inputValue()), 5);
  report.checks.push('Reduced motion jumps to the final state');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'Sólido' }).click();
  await page.getByRole('button', { name: 'Wireframe' }).click();
  await page.getByRole('button', { name: 'Combinado' }).click();
  report.checks.push('Previous viewer modes still accessible');
  assert.deepEqual(report.errors, []);
  await page.close();
  const production = await browser.newPage();
  await production.goto('http://127.0.0.1:4322/estudo-residencia/?tecnico=1');
  await production.waitForSelector('astro-island:not([ssr])');
  assert.equal(await production.getByRole('button', { name: 'Architectural Genesis — Linhas' }).count(), 0);
  report.checks.push('Genesis controls excluded from production');
  await production.close();

  const ffmpeg = `${process.env.LOCALAPPDATA}\\ms-playwright\\ffmpeg-1011\\ffmpeg-win64.exe`;
  if (existsSync(ffmpeg)) {
    const videoContext = await browser.newContext({ viewport: { width: 1500, height: 1000 }, recordVideo: { dir: 'qa/genesis', size: { width: 1500, height: 1000 } } });
    const videoPage = await videoContext.newPage();
    videoPage.on('pageerror', error => report.errors.push(error.message));
    await videoPage.goto('http://127.0.0.1:4321/estudo-residencia/?tecnico=1');
    await videoPage.waitForSelector('astro-island:not([ssr])');
    await videoPage.getByRole('button', { name: 'Abrir cena 3D' }).click();
    await videoPage.locator('canvas').waitFor();
    await videoPage.getByRole('button', { name: 'Architectural Genesis — Linhas' }).click();
    await videoPage.getByRole('button', { name: 'Reproduzir' }).click();
    await videoPage.waitForTimeout(5600);
    const sourceVideo = await videoPage.video().path();
    await videoContext.close();
    await rename(sourceVideo, 'qa/genesis/sequence.webm');
    report.video = 'qa/genesis/sequence.webm';
  } else report.video = 'Unavailable: Playwright ffmpeg executable not installed';
  assert.deepEqual(report.errors, []);
} finally {
  await browser.close();
  await writeFile('qa/genesis/browser-check.json', JSON.stringify(report, null, 2));
}
console.log(JSON.stringify(report, null, 2));
