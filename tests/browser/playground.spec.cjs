const { test, expect } = require('@playwright/test');

test('reopening survives stale exits; broken fixture exposes the race', async ({ page }) => {
  await page.goto('/gestures.html');
  for (const kind of ['broken', 'fixed']) {
    const example = page.locator(`[data-interruption="${kind}"]`);
    await example.locator('[data-replay]').click();
    await expect(example.locator('[data-replay]')).toBeEnabled();
    await expect(example.locator('[data-toggle]')).toHaveAttribute('aria-expanded', 'true');
    if (kind === 'broken') await expect(example.locator('.interruption-panel')).toBeHidden();
    else await expect(example.locator('.interruption-panel')).toBeVisible();
  }
});

test('native dialog restores keyboard focus on Escape and can reopen immediately', async ({ page }) => {
  await page.goto('/surfaces.html');
  const trigger = page.locator('#dialog-trigger');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#settings-dialog')).toHaveAttribute('open', '');
  await expect(page.locator('#settings-dialog')).toContainText('Visibility');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#settings-dialog')).toHaveAttribute('open', '');
  await expect(page.locator('#settings-dialog')).toBeVisible();
});

test('toast reversal and live reduced motion preserve state and keyboard access', async ({ page }) => {
  await page.goto('/');
  await page.locator('#toast-trigger').click();
  await page.locator('#toast-close').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#toast-trigger')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-reduced', 'true');
  await expect(page.locator('#toast')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await expect(page.locator('#toast')).toHaveJSProperty('inert', false);
  await page.locator('#toast-close').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#toast')).toHaveJSProperty('inert', true);
});

test('real pointer capture resets after cancellation and accepts another drag', async ({ page }) => {
  await page.goto('/gestures.html');
  const card = page.locator('#drag-card');
  const box = await card.boundingBox();
  const x = box.x + 15, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 50, y);
  await expect(card).toHaveClass(/is-dragging/);
  // Inject cancellation while the browser owns an actual captured pointer.
  await card.evaluate(el => el.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1 })));
  await page.mouse.up();
  await expect(card).not.toHaveClass(/is-dragging/);
  await expect(card).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await expect(card).toHaveJSProperty('inert', false);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + box.width * .6, y, { steps: 8 });
  await page.mouse.up();
  await expect(card).toHaveJSProperty('inert', true);
});

test('toast state completes without transitionend, including keyboard focus return', async ({ page }) => {
  await page.goto('/');
  for (const mode of ['broken', 'fixed']) {
    const example = page.locator(`[data-event-toast="${mode}"]`);
    await example.locator('[data-event-show]').click();
    const close = example.locator('[data-event-close]');
    await close.focus();
    await page.keyboard.press('Enter');
    await expect(example.locator('.event-toast')).toHaveJSProperty('inert', mode === 'fixed');
    if (mode === 'broken') {
      await expect(close).toBeFocused();
      await expect(example.locator('[data-event-status]')).toContainText('Waiting for transitionend');
    } else {
      await expect(example.locator('[data-event-show]')).toBeFocused();
      await expect(example.locator('.event-toast')).toHaveAttribute('aria-hidden', 'true');
    }
  }
});

test('fixed toast survives live animation removal during dismissal and reopening', async ({ page }) => {
  await page.goto('/');
  const example = page.locator('[data-event-toast="fixed"]');
  await example.locator('[data-disable-animation]').uncheck();
  await example.locator('[data-event-show]').click();
  await expect(example.locator('.event-toast')).toHaveCSS('opacity', '1');
  await example.locator('[data-event-close]').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(example.locator('.event-toast')).toHaveJSProperty('inert', true);
  await example.locator('[data-event-show]').click();
  await expect(example.locator('.event-toast')).toHaveJSProperty('inert', false);
  await expect(example.locator('.event-toast')).toHaveCSS('opacity', '1');
});

test('axis previews retain keyboard scrolling and reset their scroll position', async ({ page }) => {
  await page.goto('/gestures.html');
  for (const mode of ['broken', 'fixed']) {
    const example = page.locator(`[data-scroll-drag="${mode}"]`);
    await expect(example.locator('.axis-card')).toHaveCSS('touch-action', mode === 'fixed' ? 'pan-y' : 'none');
    const stage = example.locator('.scroll-stage');
    await stage.focus();
    await page.keyboard.press('End');
    // End may scroll smoothly; verify arrival before testing reset.
    await expect.poll(() => stage.evaluate(el => Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop))).toBeLessThan(1);
    await example.locator('[data-axis-reset]').click();
    await expect.poll(() => stage.evaluate(el => el.scrollTop)).toBe(0);
  }
});

test('touch scroll starting on the fixed card reaches the scroll container', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'Native touch injection uses Chromium CDP; keyboard and CSS checks run in all engines.');
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 1100, height: 900 } });
  const page = await context.newPage();
  await page.goto('/gestures.html');
  const session = await context.newCDPSession(page);
  for (const mode of ['broken', 'fixed']) {
    const example = page.locator(`[data-scroll-drag="${mode}"]`);
    const card = example.locator('.axis-card');
    await card.scrollIntoViewIfNeeded();
    const box = await card.boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 6; i++) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - i * 18 }] });
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const stage = example.locator('.scroll-stage');
    if (mode === 'fixed') await expect.poll(() => stage.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    else await expect.poll(() => stage.evaluate(el => el.scrollTop)).toBe(0);
    await expect(card).not.toHaveClass(/is-dragging/);
  }
  await context.close();
});
