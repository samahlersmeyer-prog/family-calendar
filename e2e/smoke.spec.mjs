// Every page opens without a crash and fits the screen (no sideways scroll) on a phone and an iPad.
import { test, expect } from '@playwright/test';

for (const path of ['/', '/tv/', '/privacy.html']) {
  test(`${path} loads cleanly`, async ({ page }) => {
    const crashes = [];
    page.on('pageerror', (e) => crashes.push(e.message));
    await page.goto(path);
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {}); // pages that keep polling never go idle
    await expect(page.locator('body')).toBeVisible();
    expect(crashes, 'uncaught errors').toEqual([]);
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(sideways, 'page scrolls sideways').toBeLessThanOrEqual(1);
  });
}

test('coloring: picture is big, taps color, zoomed drags do not', async ({ page }) => {
  await page.goto('/tv/');
  await page.evaluate(async () => {
    const m = await import('/tv/coloring.js'), el = document.createElement('div');
    document.querySelector('#bday')?.remove(); el.id = 'bday'; document.body.append(el);
    m.showColoring(el, () => '#aa5aff');
  });
  await page.locator('.cb-thumb').first().click();
  const pic = page.locator('.page'), box = await pic.boundingBox(), win = page.viewportSize();
  expect(Math.max(box.width / win.width, box.height / win.height)).toBeGreaterThan(0.7);
  const colored = () => pic.evaluate((s) => [...s.querySelectorAll('[data-f]')].filter((x) => x.getAttribute('fill')).length);
  await page.locator('[data-zoom="0.667"]').click();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx - 60, cy, { steps: 4 }); await page.mouse.up();
  expect(await colored()).toBe(0);
  await page.mouse.click(cx, cy);
  expect(await colored()).toBe(1);
});
