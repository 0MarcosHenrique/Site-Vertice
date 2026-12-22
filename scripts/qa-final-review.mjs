import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ channel: 'chrome' });
const directory = 'qa/final-review';
const production = 'http://127.0.0.1:4322/';
const report = { layouts: [], motion: [], errors: [], failedRequests: [] };
const ids = ['inicio', 'estudio', 'projetos', 'especialidades', 'processo', 'contato'];
await mkdir(directory, { recursive: true });

function monitor(page) {
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) report.failedRequests.push([response.status(), response.url()]);
  });
}

async function installMotionProbe(page) {
  await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').find(entry => entry.name.includes('gsap_ScrollTrigger')).name;
    const { ScrollTrigger } = await import(url);
    window.reviewTrigger = id => {
      const trigger = ScrollTrigger.getById(id) ?? ScrollTrigger.getAll().find(item =>
        item.trigger?.id === id || item.trigger?.closest('section')?.id === id);
      return trigger && { start: trigger.start, end: trigger.end, progress: trigger.progress };
    };
  });
}

try {
  for (const [width, height] of [[360, 800], [390, 844], [768, 1024], [1366, 768], [1920, 1080], [844, 390]]) {
    const mobile = width <= 700;
    const page = await browser.newPage({
      viewport: { width, height }, reducedMotion: 'reduce', hasTouch: mobile,
    });
    monitor(page);
    await page.goto(production);
    await page.waitForSelector('.hero[data-state="complete"]');
    for (const id of ids) {
      if (id === 'inicio' || id === 'processo') {
        await page.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id);
      } else {
        if (mobile) await page.locator('.menu-toggle').click();
        const selector = mobile ? '#mobile-menu nav' : '.desktop-nav';
        await page.locator(selector + ' a[href="#' + id + '"]').click();
        await page.waitForURL('**/#' + id);
        if (mobile) await page.waitForFunction(() => !document.querySelector('#mobile-menu').open);
      }
      await page.waitForTimeout(250);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const section = page.locator('#' + id);
      await section.locator('img').evaluateAll(async images => {
        const visible = images.filter(image => {
          const box = image.getBoundingClientRect();
          return box.bottom > 0 && box.top < innerHeight;
        });
        await Promise.all(visible.map(image => image.decode()));
      });
      if (!mobile && ['estudio', 'projetos', 'especialidades', 'contato'].includes(id)) {
        assert.equal(await page.locator('.desktop-nav [aria-current]').getAttribute('href'), '#' + id);
      }
      await page.screenshot({ path: directory + '/final-' + id + '-' + width + '.png' });
    }
    const returnLink = page.locator('#contato .contact-cta');
    assert.equal(await returnLink.getAttribute('href'), '#inicio');
    assert.match(await returnLink.textContent(), /Voltar ao início/);
    assert.equal(await returnLink.getAttribute('aria-disabled'), null);
    await returnLink.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    assert.ok(await returnLink.evaluate(element => element === document.activeElement));
    assert.notEqual(await returnLink.evaluate(element => getComputedStyle(element).outlineStyle), 'none');
    if (mobile) await returnLink.tap();
    else await page.keyboard.press('Enter');
    await page.waitForFunction(() => scrollY < 2);
    assert.ok(await page.locator('.hero').evaluate(element => element.getBoundingClientRect().top >= -2));
    if (mobile) {
      await page.locator('.menu-toggle').click();
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('#mobile-menu').open);
      assert.ok(await page.locator('.menu-toggle').evaluate(element => element === document.activeElement));
    }
    report.layouts.push({ width, height, returnHome: true, overflow: false, navigation: true });
    console.log('Layout validado', width, height);
    await page.close();
  }

  const moving = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  monitor(moving);
  await moving.goto('http://127.0.0.1:4321/');
  await moving.waitForSelector('.hero:is([data-state="playing"],[data-state="complete"])');
  if (await moving.locator('.skip-intro').isVisible()) await moving.locator('.skip-intro').click();
  await installMotionProbe(moving);
  const property = async selector => moving.locator(selector).first().evaluate(element => ({
    clip: getComputedStyle(element).clipPath,
    transform: getComputedStyle(element).transform,
    frame: element.dataset.frame,
  }));
  for (const [id, selector] of [
    ['estudio', '.studio-line'],
    ['projetos', '.project-visual'],
    ['specialties-sequence', '.specialty-progress-fill'],
    ['process-sequence', '#processo canvas'],
    ['contact-portal', '.contact-portal-image'],
  ]) {
    let range = await moving.evaluate(id => window.reviewTrigger(id), id);
    assert.ok(range);
    const seek = async progress => {
      await moving.evaluate(y => scrollTo({ top: y, behavior: 'instant' }),
        range.start + (range.end - range.start) * progress);
      await moving.waitForTimeout(1300);
      return property(selector);
    };
    const before = await seek(.2);
    const after = await seek(.8);
    assert.notDeepEqual(before, after);
    const reversed = await seek(.2);
    assert.deepEqual(before, reversed);
    await seek(.5);
    const stopped = await property(selector);
    await moving.waitForTimeout(400);
    assert.deepEqual(await property(selector), stopped);
    await moving.reload();
    await moving.waitForTimeout(1800);
    await installMotionProbe(moving);
    range = await moving.evaluate(id => window.reviewTrigger(id), id);
    const restored = await property(selector);
    await seek(range.progress);
    assert.deepEqual(await property(selector), restored);
    await seek(1.15);
    report.motion.push({ id, reverse: true, stop: true, exit: true, reload: true });
    console.log('Animação validada', id);
  }
  await moving.locator('#contato .contact-cta').focus();
  await moving.keyboard.press('Enter');
  await moving.waitForFunction(() => scrollY < 2);
  await moving.waitForSelector('.hero:is([data-state="playing"],[data-state="complete"])');
  if (await moving.locator('.skip-intro').isVisible()) await moving.locator('.skip-intro').click();
  report.smoothReturn = true;
  await moving.setViewportSize({width: 390, height: 844});
  await moving.waitForTimeout(400);
  for (const [id, selector] of [['estudio', '.studio-line'], ['projetos', '.project-visual'], ['contact-portal', '.contact-portal-image']]) {
    const range = await moving.evaluate(id => window.reviewTrigger(id), id);
    const set = async progress => {
      await moving.evaluate(y => scrollTo({top: y, behavior: 'instant'}),
        range.start + (range.end - range.start) * progress);
      await moving.waitForTimeout(1300);
      return property(selector);
    };
    const first = await set(.2);
    assert.notDeepEqual(first, await set(.8));
    assert.deepEqual(first, await set(.2));
  }
  assert.equal(await moving.locator('.pin-spacer').count(), 0);
  report.mobileMotion = true;
  await moving.close();

  const noScript = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await noScript.goto(production);
  for (const id of ids) assert.equal(await noScript.locator('#' + id).count(), 1);
  assert.equal(await noScript.locator('#processo li img').count(), 3);
  assert.equal(await noScript.locator('.specialty-scene').count(), 3);
  await noScript.locator('#contato .contact-cta').click();
  await noScript.waitForURL('**/#inicio');
  // Native smooth scrolling still works without page JavaScript. Avoid
  // an injected requestAnimationFrame poll in this disabled-script context.
  await noScript.waitForTimeout(3000);
  assert.ok(await noScript.evaluate(() => scrollY < 2));
  await noScript.close();
  report.noScript = true;

  const html = await readFile('dist/index.html', 'utf8');
  for (const match of html.matchAll(/(?:src|srcset)="([^"]+)"/g)) {
    for (const candidate of match[1].split(',')) {
      const path = candidate.trim().split(/\s+/)[0];
      if (path.startsWith('/') && !path.startsWith('//')) await readFile('dist' + path.split('?')[0]);
    }
  }
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.failedRequests, []);
  console.log(report);
} finally {
  await browser.close();
  await writeFile(directory + '/final-browser.json', JSON.stringify(report, null, 2));
}
