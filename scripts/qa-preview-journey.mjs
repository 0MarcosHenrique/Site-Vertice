import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import sharp from 'sharp';
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({channel: 'chrome'});
const root = 'qa/preview-readiness/';
const base = 'http://127.0.0.1:4322/';
const motion = process.env.PREVIEW_MOTION || 'reduce';
const report = {browser: browser.version(), motion, cases: [], errors: [], httpErrors: [], abortedRequests: []};
let currentPage;
try {
  for (const [width, height] of [[1440,900], [390,844]]) {
    const mobile = width < 700;
    const page = await browser.newPage({viewport: {width,height}, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: mobile ? 2 : 1, reducedMotion: motion});
    currentPage = page;
    page.setDefaultTimeout(20000); page.setDefaultNavigationTimeout(20000);
    console.log('Start', width, motion);
    page.on('pageerror', error => report.errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) report.httpErrors.push([response.status(), response.url()]); });
    page.on('requestfailed', request => report.abortedRequests.push([request.url(), request.failure()?.errorText]));
    await page.goto(base);
    await page.waitForSelector('.hero[data-state="complete"]');
    console.log('Hero complete', width);
    const row = {width,height,deviceScaleFactor: mobile ? 2 : 1};
    const visibleImagesReady = selector => page.waitForFunction(selector => {
      const visible = [...document.querySelectorAll(selector)].filter(image => {
        const box = image.getBoundingClientRect();
        return box.bottom > 0 && box.top < innerHeight && image.checkVisibility({checkOpacity: true});
      });
      return visible.every(image => image.complete && image.naturalWidth > 0);
    }, selector, {timeout: 10000});
    for (const id of ['estudio','projetos','especialidades','contato']) {
      if (mobile) await page.locator('.menu-toggle').click();
      await page.locator((mobile ? '#mobile-menu nav' : '.desktop-nav') + ` a[href="#${id}"]`).click();
      await page.waitForURL(`**/#${id}`);
      await page.waitForTimeout(motion === 'reduce' ? 150 : 1200);
      console.log('Navigated', width, id);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await visibleImagesReady(`#${id} img`);
      if (id === 'especialidades' && !mobile && motion !== 'reduce') {
        // Hidden lazy scenes are requested when revealed, not at the section's entry.
        // Traverse the real pinned sequence before checking all three images.
        for (let step = 0; step < 4; step++) {
          await page.mouse.wheel(0, height * .75);
          await page.waitForTimeout(1100);
          await visibleImagesReady('#especialidades img');
        }
        await page.waitForFunction(() => [...document.querySelectorAll('#especialidades img')]
          .every(image => image.complete && image.naturalWidth > 0), undefined, {timeout: 10000});
        row.specialtiesRevealed = true;
      }
      console.log('Section', width, id);
    }
    const gallery = await page.locator('#projetos .project-panel img').evaluateAll(images => images.map(image => image.getAttribute('src')));
    assert.deepEqual(gallery, ['/images/projects/vertice-arquitetura.webp','/images/projects/vertice-interiores.webp','/images/projects/vertice-construcao.webp']);
    const specialties = await page.locator('#especialidades .specialty-scene img').evaluateAll(images => images.map(image => image.getAttribute('src')));
    assert.deepEqual(specialties, ['/images/specialties/vertice-especialidade-arquitetura.webp','/images/specialties/vertice-especialidade-construcao.webp','/images/specialties/vertice-especialidade-interiores.webp']);
    assert.match(await page.locator('#projetos').textContent(), /Portfólio em curadoria/);
    assert.match(await page.locator('#especialidades').textContent(), /Imagens conceituais/);
    assert.match(await page.locator('#contato').textContent(), /Canais oficiais de contato em definição/);
    assert.equal(await page.locator('a[href^="mailto:"],a[href^="tel:"],a[href^="https://wa.me/"]').count(), 0);
    const entry = page.getByRole('link', {name: 'Explorar estudo 3D', exact: true});
    await entry.scrollIntoViewIfNeeded();
    await entry.click(); await page.waitForURL('**/estudo-residencia/');
    console.log('Entered viewer', width);
    assert.equal(await page.locator('canvas').count(), 0);
    await page.getByRole('button', {name: 'Abrir experiência 3D', exact: true}).click();
    const reset = page.getByRole('button', {name: 'Restaurar vista', exact: true});
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some(button => button.textContent === 'Restaurar vista' && !button.disabled), undefined, {timeout: 45000});
    await page.waitForTimeout(400);
    assert.equal(await page.getByRole('button').count(), 3);
    assert.equal(await page.getByRole('link', {name: 'Ferramentas de desenvolvimento'}).count(), 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const canvas = page.locator('canvas');
    const initial = await canvas.screenshot();
    const scene = page.getByRole('group', {name: /^Cena 3D/});
    await scene.focus(); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('+');
    await page.waitForTimeout(100);
    assert.notDeepEqual(await canvas.screenshot(), initial);
    await reset.click(); await page.waitForTimeout(100);
    const restored = await canvas.screenshot();
    const before = await sharp(initial).removeAlpha().raw().toBuffer();
    const after = await sharp(restored).removeAlpha().raw().toBuffer();
    row.restorePixelDifference = after.reduce((sum, byte, index) => sum + Math.abs(byte - before[index]), 0) / after.length;
    assert.ok(row.restorePixelDifference < 1, 'Restore the same public scene');
    await page.screenshot({path: `${root}journey-viewer-${width}.png`});
    console.log('Viewer restored', width);
    await page.getByRole('link', {name: 'Voltar ao site'}).click(); await page.waitForURL(base);
    await page.waitForSelector('.hero[data-state="complete"]');
    console.log('Returned to site', width);
    await page.locator('#contato .contact-cta').scrollIntoViewIfNeeded();
    await page.locator('#contato .contact-cta').focus(); await page.keyboard.press('Enter');
    console.log('Clicked final return', width);
    await page.waitForFunction(() => scrollY < 2);
    await page.goto(base + 'estudo-residencia/?tecnico=1');
    await page.getByRole('button', {name: 'Abrir experiência 3D', exact: true}).waitFor();
    assert.equal(await page.locator('fieldset').count(), 0, 'Technical query stays public in production');
    assert.equal(await page.getByRole('link', {name: 'Ferramentas de desenvolvimento'}).count(), 0);
    row.passed = ['menu and anchors','gallery and specialty images','conceptual labels','site → viewer → site','keyboard and zoom','restored scene','final return','public query isolation'];
    report.cases.push(row);
    console.log('OK journey', width, height, row.restorePixelDifference);
    await page.close();
  }
  assert.deepEqual(report.errors, []); assert.deepEqual(report.httpErrors, []);
} catch (error) {
  report.failure = {message: String(error), url: currentPage?.url(), state: await currentPage?.evaluate(() => ({
    scrollY, hero: document.querySelector('.hero')?.getAttribute('data-state'),
    bodyHeight: document.body.scrollHeight,
  })).catch(() => null)};
  await currentPage?.screenshot({path: `${root}journey-failure.png`}).catch(() => {});
  throw error;
} finally {
  await writeFile(root + (motion === 'reduce' ? 'journey.json' : 'journey-motion.json'), JSON.stringify(report,null,2));
  await browser.close();
}
