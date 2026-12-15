import { expect, test } from '@playwright/test';

const routes = ['/', '/access-control', '/cloud-solutions', '/it-infrastructure', '/contact', '/privacy-policy'] as const;

test('public routes have published pages, navigation and no horizontal overflow', async ({ page }, testInfo) => {
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), route).toBe(true);
    if (route !== '/privacy-policy') await expect(page.getByRole('link', { name: 'Contact', exact: true }).first()).toHaveAttribute('href', '/contact');
  }
  await page.goto('/cloud-solutions');
  await page.screenshot({ path: testInfo.outputPath('cloud-solutions.png'), fullPage: true });
});

test('cloud solutions renders all five capabilities and supports the selector keyboard interaction', async ({ page }, testInfo) => {
  await page.goto('/cloud-solutions');
  const ids = ['microsoft-365', 'cloud-migrations', 'business-email', 'sharepoint', 'identity-management'];
  for (const id of ids) await expect(page.locator(`[data-capability-panel="${id}"]`)).toHaveCount(1);
  const firstTab = page.locator('[data-capability-tab="microsoft-365"]');
  await expect(firstTab).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-capability-panel="microsoft-365"]')).toContainText('Give everyday work a connected home.');
  await firstTab.press('ArrowDown');
  await expect(page.locator('[data-capability-tab="cloud-migrations"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-capability-panel="cloud-migrations"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Discuss cloud solutions' }).first()).toHaveAttribute('href', '/contact?service=cloud-solutions');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('cloud-solutions-selector.png'), fullPage: true });
});

test('infrastructure page exposes the four capability anchors, floor plan and scenario contexts', async ({ page }, testInfo) => {
  await page.goto('/it-infrastructure');
  for (const id of ['networking', 'wifi', 'structured-cabling', 'cctv']) await expect(page.locator(`#${id}`)).toHaveCount(1);
  await expect(page.locator('#floorplan')).toContainText('Conceptual workplace infrastructure floor plan');
  await expect(page.locator('.floorplan-list li')).toHaveCount(8);
  await expect(page.getByRole('link', { name: 'Discuss a new installation' })).toHaveAttribute('href', '/contact?service=it-infrastructure&type=new-installation');
  await expect(page.getByRole('link', { name: 'Discuss an upgrade' })).toHaveAttribute('href', '/contact?service=it-infrastructure&type=upgrade');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('it-infrastructure.png'), fullPage: !testInfo.project.name.startsWith('mobile') });
});

test('contact route gives honest context-aware form states without submitting data', async ({ page }, testInfo) => {
  await page.goto('/contact');
  await expect(page.locator('.direct-panel')).toBeVisible();
  await expect(page.getByText('Direct contact details will appear here after owner approval.')).toBeVisible();
  await page.locator('[data-enquiry-submit]').click();
  await expect(page.locator('[data-form-status]')).toContainText('Please check the highlighted fields');
  await page.goto('/contact?service=cloud-solutions&type=consultation');
  await expect(page.locator('[data-service-choice="cloud-solutions"]')).toBeChecked();
  await expect(page.locator('input[name="type"][value="consultation"]')).toBeChecked();
  await page.locator('#fullName').fill('Test visitor');
  await page.locator('#email').fill('visitor@example.invalid');
  await page.locator('#message').fill('I would like to understand the right cloud starting point.');
  await page.locator('[data-enquiry-submit]').click();
  await expect(page.locator('[data-form-status]')).toContainText('not connected');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('contact.png'), fullPage: true });
});

test('privacy is explicitly noindex and unknown routes return the custom 404', async ({ page }) => {
  const privacy = await page.goto('/privacy-policy');
  expect(privacy?.status()).toBe(200);
  await expect(page).toHaveTitle(/Privacy policy/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  const missing = await page.goto('/route-that-does-not-exist');
  expect(missing?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('That page is not part of the route.');
});
