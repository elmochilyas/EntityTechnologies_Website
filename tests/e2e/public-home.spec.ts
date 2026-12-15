import { expect, test } from '@playwright/test';

test('home hero renders the published content without horizontal overflow', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Secure your business.');
  await expect(page.locator('h1')).toContainText('Connect your people.');
  await expect(page.locator('h1')).toContainText('Build for tomorrow.');
  await expect(page.locator('img[alt="Entity Technologies Ltd."]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('mobile navigation opens and closes with Escape', async ({ page }) => {
  await page.goto('/');
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.getByRole('button', { name: 'Open navigation menu' });
  await menu.click();
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeHidden();
});
