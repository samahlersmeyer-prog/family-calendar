// Every page opens without a crash and fits the screen (no sideways scroll) on a phone and an iPad.
import { test, expect } from '@playwright/test';

for (const path of ['/', '/tv/', '/privacy.html']) {
  test(`${path} loads cleanly`, async ({ page }) => {
    const crashes = [];
    page.on('pageerror', (e) => crashes.push(e.message));
    await page.goto(path);
    await page.waitForLoadState('networkidle').catch(() => {}); // live services may not answer locally; don't wait forever
    await expect(page.locator('body')).toBeVisible();
    expect(crashes, 'uncaught errors').toEqual([]);
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(sideways, 'page scrolls sideways').toBeLessThanOrEqual(1);
  });
}
