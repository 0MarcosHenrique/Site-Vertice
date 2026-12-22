import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const before = process.argv.includes('--before');
const root = 'qa/public-presentation';
const url = process.env.STUDY_URL || 'http://127.0.0.1:4322/estudo-residencia/';
const browser = await chromium.launch({ channel: 'chrome' });
await mkdir(root, { recursive: true });
const results = [];
const previous = await readFile(`${root}/before.json`, 'utf8').then(JSON.parse).catch(() => []);
const development = url.includes(':4321');
try {
  for (const [name, width, height] of [['desktop', 1440, 900], ['tablet', 768, 1024], ['mobile', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: name !== 'desktop', isMobile: name === 'mobile' });
    const errors = [];
    const consoleErrors = [];
    let expectedFailure = false;
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', message => { if (message.type() === 'error' && !expectedFailure) consoleErrors.push(message.text()); });
    await page.addInitScript(() => {
      window.studyProbe = { frames: [], deleted: 0 };
      let tick = 0;
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = fn => raf(time => { tick = time; fn(time); });
      const p = WebGL2RenderingContext.prototype;
      for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
        const original = p[name];
        p[name] = function (...args) {
          const now = performance.now(), data = window.studyProbe;
          let frame = data.frames.at(-1);
          if (!frame || frame.tick !== tick) data.frames.push(frame = { tick, at: now, end: now, calls: 0, triangles: 0 });
          frame.end = now;
          frame.calls++;
          frame.triangles += (name.includes('Elements') ? args[1] : args[2]) * (name.endsWith('Instanced') ? args.at(-1) : 1) / 3;
          return original.apply(this, args);
        };
      }
      for (const name of ['deleteTexture', 'deleteBuffer', 'deleteProgram']) {
        const original = p[name];
        p[name] = function (...args) { window.studyProbe.deleted++; return original.apply(this, args); };
      }
    });
    await page.goto(url);
    await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
    await page.waitForFunction(() => !document.querySelector('button')?.disabled);
    assert.equal(await page.locator('canvas').count(), 0, 'On demand');
    const start = Date.now();
    await page.getByRole('button', { name: 'Abrir experiência 3D', exact: true }).click();
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.textContent === 'Restaurar vista' && !b.disabled));
    const loadMs = Date.now() - start;
    await page.waitForTimeout(1300);
    const stage = page.getByRole('group', { name: /^Cena 3D/ });
    const camera = before && development ? await page.evaluate(async () => {
      const m = await import('/src/lib/three/residence-camera.ts');
      const rect = document.querySelector('canvas').getBoundingClientRect();
      return m.fitResidenceView('right', rect.width / rect.height);
    }) : before ? previous.find(item => item.name === name)?.camera ?? null : null;
    await page.screenshot({ path: `${root}/${before ? 'before' : 'after'}-${name}.png` });
    await stage.screenshot({ path: `${root}/${before ? 'before' : 'after'}-${name}-scene.png` });
    const count = await page.evaluate(() => window.studyProbe.frames.length);
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => window.studyProbe.frames.length), count, 'Idle scene');
    const result = { name, width, height, loadMs, camera, errors, consoleErrors,
      resources: await page.evaluate(() => performance.getEntriesByType('resource').map(entry => ({ url: new URL(entry.name).pathname, bytes: entry.encodedBodySize }))),
      probe: await page.evaluate(() => window.studyProbe) };
    results.push(result);
    if (!before) {
      assert.equal(await page.getByRole('button').count(), 3, 'Simplified controls');
      const reset = page.getByRole('button', { name: 'Restaurar vista', exact: true });
      const canvas = page.locator('canvas');
      const shot = async suffix => { await page.waitForTimeout(180); await stage.screenshot({ path: `${root}/${name}-${suffix}.png` }); };
      const readPose = () => page.evaluate(() => window.__verticePublicStudyQA?.state());
      const initial = await readPose();
      if (!development) {
        assert.equal(initial, undefined, 'No production diagnostics');
        assert.equal(await page.getByRole('link', { name: 'Ferramentas de desenvolvimento' }).count(), 0);
      }
      if (development) {
        result.initial = initial;
        const points = await page.evaluate(() => window.__verticePublicStudyQA.bounds());
        assert.ok(points.every(([x, y, z]) => Math.abs(x) < 1 && Math.abs(y) < 1 && z > -1 && z < 1), 'House fits initial view');
        result.ndc = { x: [Math.min(...points.map(p => p[0])), Math.max(...points.map(p => p[0]))], y: [Math.min(...points.map(p => p[1])), Math.max(...points.map(p => p[1]))] };
        const old = previous.find(item => item.name === name)?.camera;
        if (old) {
          await page.evaluate(old => window.__verticePublicStudyQA.pose(old.position, old.target, 23), old);
          await shot('same-camera-after');
          await reset.click();
        }
      }
      await stage.focus();
      await page.keyboard.press('+');
      if (development) assert.notDeepEqual((await readPose()).position, initial.position, 'Keyboard zoom');
      await page.keyboard.press('Home');
      if (development) assert.deepEqual((await readPose()).position.map(n => +n.toFixed(6)), initial.position.map(n => +n.toFixed(6)), 'Restore by keyboard');
      await page.keyboard.press('ArrowLeft');
      if (development) assert.notDeepEqual((await readPose()).position, initial.position, 'Keyboard rotation');
      await page.keyboard.press('ArrowUp');
      await shot('keyboard');
      await reset.click();
      const box = await canvas.boundingBox();
      await page.mouse.move(box.x + box.width * .5, box.y + box.height * .5);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * .68, box.y + box.height * .49, { steps: 18 });
      await page.mouse.up();
      if (development) assert.notDeepEqual((await readPose()).position, initial.position, 'Drag rotation');
      await shot('rotated');
      await page.mouse.wheel(0, -180);
      await page.waitForTimeout(150);
      await page.getByRole('button', { name: 'Aproximar', exact: true }).click();
      await page.getByRole('button', { name: 'Afastar', exact: true }).click();
      await reset.click();
      if (name === 'mobile') {
        const cdp = await page.context().newCDPSession(page);
        const x = box.x + box.width * .5, y = box.y + box.height * .5;
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 0 }] });
        for (let i = 1; i <= 12; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + i * 4, y, id: 0 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        if (development) assert.notDeepEqual((await readPose()).position, initial.position, 'Touch rotation');
        await reset.click();
        const beforePinch = await readPose();
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x - 30, y, id: 0 }, { x: x + 30, y, id: 1 }] });
        for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 30 - i * 3, y, id: 0 }, { x: x + 30 + i * 3, y, id: 1 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        if (development) assert.notDeepEqual((await readPose()).position, beforePinch.position, 'Pinch zoom');
        await reset.click();
        await cdp.detach();
      }
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await reset.focus(); await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
      const stable = await page.evaluate(() => window.studyProbe.frames.length);
      await page.waitForTimeout(500);
      assert.equal(await page.evaluate(() => window.studyProbe.frames.length), stable, 'Resting scene with reduced motion');
      if (development) {
        assert.deepEqual((await readPose()).position.map(n => +n.toFixed(6)), initial.position.map(n => +n.toFixed(6)), 'Restored pose');
        await page.evaluate(() => window.__verticePublicStudyQA.pose([-24, 9, 27], [0, 3.2, 1.5])); await shot('left');
        await page.evaluate(() => window.__verticePublicStudyQA.pose([30, 9, 3], [0, 3.2, 1.5])); await shot('side');
        await reset.click();
      }
      await page.waitForTimeout(200);
      result.navigationFrame = await page.evaluate(() => window.studyProbe.frames.at(-1));
      const deleted = await page.evaluate(() => window.studyProbe.deleted);
      expectedFailure = true;
      await canvas.evaluate(el => el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
      await page.getByRole('button', { name: 'Tentar novamente', exact: true }).waitFor();
      assert.equal(await page.locator('canvas').count(), 0, 'Unmount after context loss');
      assert.ok(await page.evaluate(() => window.studyProbe.deleted) > deleted, 'WebGL resources disposed');
      if (development) assert.equal(await page.evaluate(() => window.__verticePublicStudyQA), undefined, 'Development hook removed');
      await page.getByRole('button', { name: 'Tentar novamente', exact: true }).click();
      expectedFailure = false;
      await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.textContent === 'Restaurar vista' && !b.disabled));
      await page.waitForTimeout(500);
      if (development) {
        result.reopened = await readPose();
        assert.deepEqual(result.reopened.memory, initial.memory, 'Memory stable after remount');
      }
      const back = page.getByRole('link', { name: 'Voltar ao site' });
      assert.equal(await back.getAttribute('href'), '/');
      await back.focus(); await page.keyboard.press('Enter'); await page.waitForURL(/:\d+\/$/);
      result.interactions = 'zoom, wheel, drag, arrows, Home, reset, reduced motion, context loss, retry, back';
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(consoleErrors, []);
    console.log(name, loadMs, 'ms', count, 'frames');
    await page.close();
  }
  if (!before) for (const failure of ['WebGL', 'HDR']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    if (failure === 'WebGL') await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === 'webgl2' ? null : original.call(this, type, ...args);
      };
    });
    else await page.route('**/*.hdr', route => route.abort());
    await page.goto(url);
    await page.getByRole('button', { name: 'Abrir experiência 3D', exact: true }).click();
    await page.getByRole('button', { name: 'Tentar novamente', exact: true }).waitFor();
    assert.equal(await page.locator('canvas').count(), 0, 'Failure releases scene');
    await page.locator('img').last().evaluate(img => img.decode());
    assert.ok(await page.getByRole('link', { name: 'Voltar ao site' }).isVisible());
    await page.screenshot({ path: `${root}/fallback-${failure}.png` });
    results.push({ name: `fallback-${failure}`, passed: true });
    console.log('fallback', failure, 'OK');
    await page.close();
  }
} finally {
  await writeFile(`${root}/${before ? 'before' : development ? 'after-development' : 'after'}.json`, JSON.stringify(results, null, 2));
  await browser.close();
}
