import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

const routes = ['/', '/access-control', '/cloud-solutions', '/it-infrastructure', '/contact'] as const;

for (const route of routes) {
  test(`${route} remains readable and navigable with JavaScript disabled`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main-content');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /http:\/\/localhost:8787\//);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), route).toBe(true);
  });
}

test('contact remains honest when JavaScript is disabled', async ({ page }) => {
  await page.goto('/contact');
  await expect(page.getByText('Direct contact details will appear here after owner approval.')).toBeVisible();
  await expect(page.getByRole('status')).toContainText(/enquiry service is not connected/i);
});

test('mobile home remains usable at 200% text zoom with reduced motion', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Run once against the mobile viewport.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await expect(page.locator('h1')).toBeVisible();
  const result = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
  }));
  expect(result.scrollWidth).toBeLessThanOrEqual(result.clientWidth);
  expect(result.scrollBehavior).toBe('auto');
});
