import { expect, test } from '@playwright/test';

test('home renders published content, anchors and service destinations', async ({ page }, testInfo) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => pageErrors.push(error));
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Secure your business.');
  await expect(page.locator('h1')).toContainText('Connect your people.');
  await expect(page.locator('h1')).toContainText('Build for tomorrow.');
  await expect(page.locator('img[alt="Entity Technologies Ltd."]')).toBeVisible();
  await expect(page.locator('#about')).toBeVisible();
  await expect(page.locator('#services')).toBeVisible();
  await expect(page.locator('#solutions')).toBeVisible();
  await expect(page.locator('#approach')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore access control' })).toHaveAttribute('href', '/access-control');
  await expect(page.getByRole('link', { name: 'Explore cloud solutions' })).toHaveAttribute('href', '/cloud-solutions');
  await expect(page.getByRole('link', { name: 'Explore IT infrastructure' })).toHaveAttribute('href', '/it-infrastructure');
  await expect(page.getByText('No approved commercial offers are published yet.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(pageErrors).toHaveLength(0);
  await page.screenshot({ path: testInfo.outputPath('home.png'), fullPage: true });
});

test('access control renders the static system explanation and FAQ without horizontal overflow', async ({ page }, testInfo) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => pageErrors.push(error));
  await page.goto('/access-control');
  await expect(page).toHaveTitle(/Access Control Solutions/);
  await expect(page.locator('h1')).toHaveText('Take control of who enters your business.');
  await expect(page.locator('#solutions')).toBeVisible();
  await expect(page.locator('#access-system')).toContainText('Present your credential');
  await expect(page.locator('#access-system')).toContainText('Verify permissions');
  await expect(page.locator('#access-system')).toContainText('Control the entrance');
  await expect(page.locator('#access-system')).toContainText('Manage access');
  await expect(page.locator('details')).toHaveCount(7);
  await page.locator('details').first().locator('summary').click();
  await expect(page.locator('details').first()).toHaveAttribute('open', '');
  await expect(page.locator('details').first().locator('p')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(pageErrors).toHaveLength(0);
  await page.screenshot({ path: testInfo.outputPath('access-control.png'), fullPage: true });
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
