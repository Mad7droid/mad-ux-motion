const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const manifest = JSON.parse(fs.readFileSync(path.join(process.env.UX_MOTION_EVAL_DIR, 'manifest.json'), 'utf8'));

test.beforeEach(async ({ page }) => { await page.goto('/'); });

if (manifest.scenario === 'interruption') {
  test('latest open state survives an earlier exit cleanup', async ({ page }) => {
    await page.locator('#toggle').click();
    // Issue all requests in one task so the original exit cannot have finished.
    await page.evaluate(() => {
      document.querySelector('#toggle').click();
      document.querySelector('#toggle').click();
    });
    // Wait beyond the starter's 220ms cleanup to expose stale removal.
    await page.waitForTimeout(400);
    await expect(page.locator('#toggle')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#panel')).toBeVisible();
    await expect(page.locator('#panel')).toHaveJSProperty('inert', false);
    await page.locator('#action').focus();
    await expect(page.locator('#action')).toBeFocused();
  });
  test('closing from inside returns focus immediately', async ({ page }) => {
    await page.locator('#toggle').click();
    await page.locator('#action').focus();
    await page.evaluate(() => document.querySelector('#toggle').click());
    await expect(page.locator('#toggle')).toBeFocused();
    await expect(page.locator('#panel')).toHaveJSProperty('inert', true);
    await expect(page.locator('#panel')).toHaveAttribute('aria-hidden', 'true');
  });
}

if (manifest.scenario === 'reduced-motion') {
  test('reduced motion removes travel before opening and after a live change', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const transform = () => page.locator('#toast').evaluate(el => {
      const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      return { x: matrix.m41, y: matrix.m42, scaleX: matrix.m11, scaleY: matrix.m22 };
    });
    await expect.poll(transform).toEqual({ x: 0, y: 0, scaleX: 1, scaleY: 1 });
    await page.locator('#show').click();
    await expect(page.locator('#toast')).toHaveJSProperty('inert', false);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.locator('#dismiss').click();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(transform).toEqual({ x: 0, y: 0, scaleX: 1, scaleY: 1 });
  });
  test('dismissal and focus complete even when CSS transitions are disabled', async ({ page }) => {
    await page.addStyleTag({ content: '* { transition: none !important; animation: none !important; }' });
    await page.locator('#show').click();
    await page.locator('#dismiss').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#toast')).toHaveJSProperty('inert', true);
    await expect(page.locator('#toast')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('#show')).toBeFocused();
  });
}

if (manifest.scenario === 'scroll-ownership') {
  test('horizontal card allows vertical touch panning', async ({ page }) => {
    await expect(page.locator('#card')).toHaveCSS('touch-action', 'pan-y');
    const scroll = page.locator('#scroll');
    await scroll.focus();
    await page.keyboard.press('End');
    await expect.poll(() => scroll.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  });
  test('pointer capture and cancellation allow a second drag', async ({ page }) => {
    const card = page.locator('#card');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const box = await card.boundingBox();
    const x = box.x + 15, y = box.y + 15;
    await card.evaluate(el => el.addEventListener('pointerdown', event => { window.__evaluationPointerId = event.pointerId; }, { capture: true, once: true }));
    await page.mouse.move(x, y);
    await page.mouse.down();
    const pointerId = await page.evaluate(() => window.__evaluationPointerId);
    await expect.poll(() => card.evaluate((el, id) => el.hasPointerCapture(id), pointerId)).toBe(true);
    await page.mouse.move(x + 50, y);
    await card.evaluate((el, id) => el.dispatchEvent(new PointerEvent('pointercancel', { pointerId: id })), pointerId);
    await page.mouse.up();
    const offset = () => card.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41);
    await expect.poll(offset).toBe(0);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 40, y);
    await expect.poll(offset).toBeGreaterThan(0);
    await page.mouse.up();
    await page.locator('#reset').click();
    await expect.poll(offset).toBe(0);
  });
}

if (manifest.scenario === 'project-tokens') {
  test('disclosure follows the existing surface token, including a runtime change', async ({ page }) => {
    await page.locator('#toggle').click();
    const rootToken = await page.locator('html').evaluate(el => getComputedStyle(el).getPropertyValue('--motion-surface').trim());
    expect(rootToken).toBe('220ms');
    const durations = () => page.locator('#panel').evaluate(el => getComputedStyle(el).transitionDuration.split(',').map(Number.parseFloat));
    await expect.poll(durations).toContain(0.22);
    await page.locator('html').evaluate(el => el.style.setProperty('--motion-surface', '310ms'));
    await expect.poll(durations).toContain(0.31);
  });
  test('collapsed content stays inert and reduced motion removes travel', async ({ page }) => {
    await page.locator('#toggle').click();
    await page.locator('#toggle').click();
    await expect(page.locator('#panel')).toHaveJSProperty('inert', true);
    await expect(page.locator('#toggle')).toHaveAttribute('aria-expanded', 'false');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(() => page.locator('#panel').evaluate(el => {
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      return Math.abs(m.m41) + Math.abs(m.m42);
    })).toBe(0);
  });
}
