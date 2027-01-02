import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

const routes = ['/', '/access-control', '/cloud-solutions', '/it-infrastructure', '/education', '/contact'] as const;

for (const route of routes) {
  test(`${route} remains readable and navigable with JavaScript disabled`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main-content');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /http:\/\/localhost:8787\//);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), route).toBe(true);
  });
}

test('access-control exposes every solution, step and project link without JavaScript', async ({ page }) => {
  await page.goto('/access-control');
  await expect(page.locator('[data-explorer-panel]:visible')).toHaveCount(6);
  await expect(page.locator('#access-system li p:visible')).toHaveCount(4);
  await expect(page.locator('[data-hotspot-id]:visible, [data-demo-step]:visible, [data-explorer-tab]:visible')).toHaveCount(0);
  for (const type of ['new-installation', 'upgrade', 'consultation']) {
    await expect(page.locator(`.selector-nojs-links a[href="/contact?service=access-control&type=${type}"]`)).toBeVisible();
  }
});

test('contact remains readable and honest when JavaScript is disabled', async ({ page }) => {
  await page.goto('/contact');
  await expect(page.locator('#step-1-heading')).toBeVisible();
  await expect(page.locator('#step-2-heading')).toBeVisible();
  await expect(page.locator('#enquiry-phone')).toBeVisible();
  await expect(page.locator('#enquiry-location')).toBeVisible();
  await expect(page.getByRole('status')).toContainText(/paused pending final privacy approval/i);
  await expect(page.locator('[data-submit-button]')).toBeDisabled();
});

test('mobile pages remain usable at 200% text zoom with reduced motion', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Run once against the mobile viewport.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const route of routes) {
    await page.goto(route);
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await expect(page.locator('main h1')).toBeVisible();
    const result = await page.evaluate(async () => {
      await document.fonts.ready;
      return {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      };
    });
    expect(result.scrollWidth, route).toBeLessThanOrEqual(result.clientWidth);
    expect(result.scrollBehavior, route).toBe('auto');
  }
});
