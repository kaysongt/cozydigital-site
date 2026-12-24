import assert from 'node:assert/strict';
import { readdir, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
const origin = process.env.SITE_TEST_ORIGIN || 'http://127.0.0.1:4173';
const endpoint = 'https://hub.cozydigital.org/api/webhook/lead';
async function routes(dir, prefix = '') {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) result.push(...await routes(`${dir}/${entry.name}`, `${prefix}/${entry.name}`));
    else if (entry.name === 'page.tsx') result.push(`${prefix}/`);
  }
  return result;
}
const browser = await chromium.launch(process.env.SITE_TEST_BROWSER ? { executablePath: process.env.SITE_TEST_BROWSER } : {});
const errors = [];
let checks = 0;
async function context(width = 1440, reducedMotion = 'reduce') {
  const ctx = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion });
  await ctx.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
  const page = await ctx.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(10000);
  return { ctx, page };
}
async function visit(page, path) { await page.goto(origin + path, { waitUntil: 'domcontentloaded', timeout: 15000 }); await page.waitForTimeout(200); }
try {
  for (const width of [1440, 390]) {
    const { ctx, page } = await context(width);
    for (const path of await routes('src/app')) {
      const response = await page.goto(origin + path, { waitUntil: 'domcontentloaded', timeout: 15000 });
      assert.equal(response.status(), 200, path);
      await page.evaluate(async () => { const height = document.body.scrollHeight; for (let y = 0; y < height; y += 800) { scrollTo(0, y); await new Promise(r => setTimeout(r, 20)); } });
      assert.equal(await page.locator('h1').count(), 1, `${path}: heading`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false, `${path}: overflow at ${width}`);
      assert.equal(await page.locator('dialog[open], .audit-popup, [role="dialog"]').count(), 0, `${path}: popup`);
      checks++;
      console.log(`Page passed: ${width}px ${path}`);
    }
    await ctx.close();
  }
  for (const [width, height] of [[1440, 836], [390, 844], [320, 640]]) {
    const { ctx, page } = await context(width);
    await page.setViewportSize({ width, height });
    await visit(page, '/');
    const hero = page.locator('[data-minimal-home] section').first();
    const cta = page.getByRole('link', { name: 'Book your free strategy call', exact: true });
    assert.equal(await hero.locator(':scope > div:first-child a, :scope > div:first-child button').count(), 1, 'Only one hero action');
    assert.equal(await cta.count(), 1);
    assert.equal(await page.locator('.studio-nav-primary, .footer-audit-promo, .cozy-chat-launcher').filter({ visible: true }).count(), 0);
    const box = await cta.boundingBox();
    assert.ok(box.height >= 44 && box.y + box.height < height, 'Comfortable target above the fold');
    assert.ok(Math.abs(box.x + box.width / 2 - width / 2) < 2, 'Centred action');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'No horizontal overflow');
    await hero.locator('[data-project-preview] img:visible').evaluate(img => img.decode());
    await cta.focus();
    await page.keyboard.press('Enter');
    await page.waitForURL('**/cozy-booking/#schedule');
    await page.locator('#schedule iframe').waitFor({ state: 'visible' });
    assert.ok(await page.getByRole('link', { name: /Open calendar in a new tab/ }).isVisible());
    assert.equal(await page.evaluate(() => (window.dataLayer || []).filter(entry =>
      entry[0] === 'event' && entry[1] === 'strategy_call_click' &&
      entry[2]?.cta_location === 'homepage_hero').length), 1, 'One intent event; no booking claim');
    checks++;
    await ctx.close();
  }
  {
    console.log('Checking featured project rotation and motion preferences');
    const names = ['Contractor workspace', 'A E Talley Construction', 'Creek Health', 'Zoe Life', 'Dear Pastor’s Wife', 'Dr. Alicia Watkins', 'Dr. Boyce Watkins', 'Essential Massage by Mesha'];
    for (const width of [1440, 390, 320]) {
      const { ctx, page } = await context(width);
      await visit(page, '/');
      const carousel = page.getByRole('region', { name: 'Featured projects' });
      const project = carousel.locator('[data-featured-project-name]');
      const image = carousel.locator('[data-project-preview] img:visible');
      assert.equal(await project.innerText(), names[0]);
      assert.equal(await carousel.getByRole('button', { name: 'Play project rotation' }).isVisible(), true, 'Reduced motion defaults to paused');
      const initialPreview = await carousel.locator('[data-project-preview]').boundingBox();
      for (let i = 0; i < names.length; i++) {
        assert.equal(await project.innerText(), names[i]);
        assert.equal(await image.count(), 1);
        await image.evaluate(img => img.decode());
        const href = await carousel.getByRole('link').getAttribute('href');
        assert.ok(href);
        if (i === 1) assert.equal(href, '/work/#ae-talley');
        if (i === 2) assert.equal(href, '/work/#creek-health');
        const frame = await carousel.locator('[data-project-preview]').boundingBox();
        assert.equal(frame.width, initialPreview.width, 'Preview width is stable across projects');
        assert.equal(frame.height, initialPreview.height, 'Preview height is stable across projects');
        const hit = await carousel.getByRole('link').boundingBox();
        assert.ok(hit.height >= 44, 'Project link has comfortable touch target');
        for (const button of await carousel.getByRole('button').all()) {
          const b = await button.boundingBox();
          assert.ok(b.width >= 44 && b.height >= 44, 'Navigation button has comfortable touch target');
        }
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'No horizontal overflow on any slide');
        if (process.env.HOME_SHOWCASE_SCREENSHOTS) {
          const folder = process.env.HOME_SHOWCASE_SCREENSHOTS;
          await mkdir(folder, { recursive: true });
          await carousel.screenshot({ path: folder + '/' + width + '-slide-' + (i + 1) + '.png', animations: 'disabled' });
          if (i === 0) {
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
            await page.screenshot({ path: folder + '/' + width + '-homepage.png', fullPage: true, animations: 'disabled' });
          }
        }
        await carousel.getByRole('button', { name: 'Next project' }).click();
      }
      assert.equal(await project.innerText(), names[0], 'Wraps forward');
      await carousel.getByRole('button', { name: 'Previous project' }).click();
      assert.equal(await project.innerText(), names.at(-1), 'Wraps backward');
      await ctx.close();
    }
    const { ctx, page } = await context(1440, 'no-preference');
    await visit(page, '/');
    const carousel = page.getByRole('region', { name: 'Featured projects' });
    const project = carousel.locator('[data-featured-project-name]');
    await page.mouse.move(5, 5);
    await carousel.getByRole('button', { name: 'Pause project rotation' }).waitFor();
    await page.waitForFunction(() => document.querySelector('[data-featured-project-name]')?.textContent === 'A E Talley Construction', undefined, { timeout: 10000 });
    await carousel.getByRole('button', { name: 'Pause project rotation' }).click();
    await page.mouse.move(5, 5);
    await page.locator('h1').click();
    const paused = await project.innerText();
    await page.waitForTimeout(7000);
    assert.equal(await project.innerText(), paused, 'Explicit pause persists after leaving carousel');
    await carousel.getByRole('button', { name: 'Play project rotation' }).click();
    await page.mouse.move(5, 5);
    await page.locator('h1').click();
    await page.waitForFunction((name) => document.querySelector('[data-featured-project-name]')?.textContent !== name, paused, { timeout: 10000 });
    // Focus in by keyboard: rotation control must be first and stop until explicit Play.
    await page.getByRole('link', { name: 'Book your free strategy call', exact: true }).focus();
    await page.keyboard.press('Tab');
    assert.equal(await carousel.getByRole('button', { name: 'Play project rotation' }).evaluate(el => el === document.activeElement), true, 'Rotation control is first in carousel tab order');
    const keyboardPaused = await project.innerText();
    for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
    assert.equal(await carousel.evaluate(el => el.contains(document.activeElement)), false, 'Keyboard focus left carousel');
    await page.waitForTimeout(7000);
    assert.equal(await project.innerText(), keyboardPaused, 'Leaving carousel must not restart rotation');
    await carousel.getByRole('button', { name: 'Play project rotation' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction((name) => document.querySelector('[data-featured-project-name]')?.textContent !== name, keyboardPaused, { timeout: 10000 });
    await ctx.close();
    checks += 14;
  }
  {
    console.log('Checking navigation, theme and carousel');
    const { ctx, page } = await context(390);
    await visit(page, '/');
    await page.getByRole('button', { name: 'Open menu', exact: true }).click();
    assert.equal(await page.locator('#mobile-navigation').isVisible(), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#mobile-navigation').count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Open menu', exact: true }).evaluate(e => e === document.activeElement), true);
    await page.getByRole('button', { name: 'Open menu', exact: true }).click();
    await page.locator('#mobile-navigation').getByRole('link', { name: 'Services', exact: true }).click();
    await page.waitForURL(url => /\/services\/?$/.test(url.pathname));
    assert.equal(await page.locator('#mobile-navigation').count(), 0);
    await visit(page, '/');
    await page.getByRole('button', { name: 'Open menu', exact: true }).click();
    await page.getByRole('button', { name: 'Switch to dark mode' }).first().click();
    await page.reload();
    assert.equal(await page.locator('html').evaluate(e => e.classList.contains('light')), false);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await visit(page, '/work/#client-work');
    assert.match(await page.locator('#ae-talley').innerText(), /Demo/);
    assert.match(await page.locator('#ae-talley').innerText(), /fictional records/);
    assert.equal(await page.locator('#ae-talley a').getAttribute('href'), '/talley-app-demo/');
    assert.equal(await page.locator('#creek-health a').getAttribute('href'), 'https://creekhomehealth.com/');
    await page.getByRole('button', { name: 'Next design', exact: true }).click();
    assert.match(await page.locator('.design-carousel-caption').innerText(), /Dew Theory/);
    await page.getByRole('button', { name: 'Show Orbit', exact: true }).click();
    assert.match(await page.locator('.design-carousel-caption').innerText(), /Orbit/);
    await page.getByRole('button', { name: 'Previous design', exact: true }).click();
    assert.match(await page.locator('.design-carousel-caption').innerText(), /Dew Theory/);
    checks += 6;
    await ctx.close();
  }
  {
    console.log('Checking playbook and audit submissions');
    const { ctx, page } = await context();
    let body = { ok: false }; let status = 200; let submissions = 0;
    await page.route(endpoint, route => { submissions++; return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) }); });
    await visit(page, '/free-playbook/');
    await page.getByRole('button', { name: 'Continue' }).click();
    assert.equal(submissions, 0);
    await page.getByLabel('Your name', { exact: true }).fill('QA Test');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByLabel('Email address', { exact: true }).fill('qa@example.invalid');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Referrals / word of mouth', exact: true }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: "Okay, but it could be much better", exact: true }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: '6-15', exact: true }).click();
    await page.getByRole('button', { name: 'Get the Playbook' }).click();
    await page.locator('p[role="alert"]').waitFor();
    assert.match(await page.locator('p[role="alert"]').innerText(), /couldn’t save/);
    assert.equal(await page.getByRole('heading', { name: "You're all set!" }).count(), 0);
    status = 500;
    await page.getByRole('button', { name: 'Get the Playbook' }).click();
    await page.waitForTimeout(200);
    assert.equal(await page.locator('p[role="alert"]').isVisible(), true);
    status = 200; body = { ok: true };
    await page.getByRole('button', { name: 'Get the Playbook' }).click();
    await page.getByRole('heading', { name: "You're all set!" }).waitFor();
    assert.equal(await page.getByRole('link', { name: 'Download the Playbook', exact: true }).getAttribute('href'), '/downloads/cozy-digital-playbook.pdf');
    assert.equal(ctx.pages().length, 1, 'No unsolicited download popup');
    checks += 4;
    await visit(page, '/free-audit/');
    body = { ok: false };
    for (const [name, value] of Object.entries({ name: 'QA Test', email: 'qa@example.invalid', website: 'https://example.com', business: 'QA testing', frustration: 'QA verification' })) await page.locator(`form [name="${name}"]`).fill(value);
    for (const [name, value] of Object.entries({ goal: 'More leads', handledBy: 'Me', timeline: 'ASAP' })) await page.locator(`form [name="${name}"]`).selectOption(value);
    await page.getByRole('button', { name: 'Get My Free Digital Presence Audit' }).click();
    await page.locator('p[role="alert"]').waitFor();
    assert.equal(await page.locator('[name="email"]').inputValue(), 'qa@example.invalid');
    body = { ok: true };
    await page.getByRole('button', { name: 'Get My Free Digital Presence Audit' }).click();
    await page.waitForFunction(() => !document.querySelector('form'));
    checks += 2;
    await ctx.close();
  }
  for (const width of [1440, 390]) {
    console.log(`Checking Cozy Assistant at ${width}px`);
    const { ctx, page } = await context(width);
    let calls = 0;
    let aiResponse = { mode: 'ai', text: 'We can help plan a website and video project.', links: ['booking', 'not-a-real-link'] };
    await page.route('https://hub.cozydigital.org/api/public/chat', route => {
      calls++;
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify(aiResponse) });
    });
    await visit(page, '/about/');
    assert.equal(await page.locator('#cozy-chat-dialog').count(), 0, 'Chat never opens automatically');
    await page.getByRole('button', { name: 'Open Cozy chat', exact: true }).click();
    const dialog = page.locator('#cozy-chat-dialog');
    await dialog.waitFor({ state: 'visible' });
    assert.equal(await page.locator('#cozy-chat-input').evaluate(el => el === document.activeElement), true);
    const bounds = await dialog.boundingBox();
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width && bounds.y >= 0 && bounds.y + bounds.height <= 1000, 'Chat fits viewport');
    await page.getByRole('button', { name: 'Explore services', exact: true }).click();
    assert.match(await dialog.innerText(), /builds websites and landing pages/);
    assert.equal(calls, 0, 'Common answers do not spend AI quota');
    await dialog.getByRole('link', { name: 'Explore services', exact: false }).click();
    await page.waitForURL(url => /\/services\/?$/.test(url.pathname));
    assert.equal(await page.locator('#cozy-chat-dialog').count(), 0, 'Navigation dismisses chat');
    await page.getByRole('button', { name: 'Open Cozy chat', exact: true }).click();
    await page.getByLabel('What can I help you find?', { exact: true }).fill('How much does a website cost?');
    await page.getByRole('button', { name: 'Send message', exact: true }).click();
    assert.match(await dialog.innerText(), /confirm your price in writing/);
    await page.getByLabel('What can I help you find?', { exact: true }).fill('Can you explain an unusual combination for my small business?');
    await page.getByRole('button', { name: 'Send message', exact: true }).click();
    await dialog.getByText(aiResponse.text, { exact: true }).waitFor();
    assert.equal(calls, 1);
    assert.equal(await dialog.locator('a[href*="not-a-real"]').count(), 0, 'Unknown AI links cannot render');
    aiResponse = { mode: 'site' };
    await page.getByLabel('What can I help you find?', { exact: true }).fill('Another unusual question without a matching topic');
    await page.getByRole('button', { name: 'Send message', exact: true }).click();
    await dialog.getByText(/I don’t have a confirmed answer/).waitFor();
    await page.getByRole('button', { name: 'Clear conversation', exact: true }).click();
    assert.equal(await dialog.locator('.cozy-chat-message-user').count(), 0);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#cozy-chat-dialog').count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Open Cozy chat', exact: true }).evaluate(el => el === document.activeElement), true);
    checks += 10;
    await ctx.close();
  }
  assert.deepEqual(errors, []);
  console.log(`Passed ${checks} site checks: pages, layouts, popup removal, mobile navigation, theme, carousel, form failures and retries.`);
} finally { await browser.close(); }
