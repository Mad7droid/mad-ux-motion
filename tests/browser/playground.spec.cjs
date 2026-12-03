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
