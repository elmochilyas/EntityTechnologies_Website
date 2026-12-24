import { expect, test } from '@playwright/test';

test('home renders published content, anchors and service destinations', async ({ page }, testInfo) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => pageErrors.push(error));
  await page.goto('/');
  const heading = page.locator('main h1');
  await expect(heading).toContainText('One partner to');
  await expect(heading).toContainText('protect every entrance.');
  await expect(heading).toContainText('modernise your cloud.');
  await expect(heading).toContainText('strengthen your network.');
  await expect(page.locator('[data-home-hero]')).toHaveAttribute('data-js-ready', 'true');
  await expect(page.locator('img[alt="Entity Technologies Ltd."]')).toBeVisible();
  await expect(page.locator('#about')).toBeVisible();
  await expect(page.locator('#services')).toBeVisible();
  await expect(page.locator('#solutions')).toBeVisible();
  await expect(page.locator('#approach')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore access control' })).toHaveAttribute('href', '/access-control');
  await expect(page.getByRole('link', { name: 'Explore cloud solutions' })).toHaveAttribute('href', '/cloud-solutions');
  await expect(page.getByRole('link', { name: 'Explore IT infrastructure' })).toHaveAttribute('href', '/it-infrastructure');
  await expect(page.getByText('Every project is scoped and quoted around your premises and requirements.')).toBeVisible();
  await expect(page.getByText('No approved')).toHaveCount(0);
  await expect(page.getByText('owner approval')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(pageErrors).toHaveLength(0);
  await page.screenshot({ path: testInfo.outputPath('home.png'), fullPage: true });
});

test('access control renders the redesigned creative experience and interactive states without horizontal overflow', async ({ page }, testInfo) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => pageErrors.push(error));
  await page.goto('/access-control');
  await expect(page).toHaveTitle(/Access Control Solutions/);
  const heading = page.locator('main h1');
  await expect(heading).toContainText('Control who enters.');
  await expect(heading).toContainText('Protect what matters.');

  const reader = page.getByRole('button', { name: 'Reader', exact: true });
  await reader.click();
  await expect(reader).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#hero-hotspot-readout')).toContainText('Electronic reader:');
  await reader.press('Escape');
  await expect(reader).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#hero-hotspot-readout')).toBeHidden();

  await expect(page.locator('#solutions')).toBeVisible();
  await page.locator('[data-explorer-tab="magnetic-locks"]').click();
  await expect(page.locator('[data-explorer-tab="magnetic-locks"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-explorer-panel="magnetic-locks"]')).toBeVisible();
  await page.locator('[data-explorer-tab="magnetic-locks"]').press('End');
  await expect(page.locator('[data-explorer-tab="readers-and-controllers"]')).toBeFocused();
  await expect(page.locator('[data-explorer-panel="readers-and-controllers"]')).toBeVisible();

  await expect(page.locator('#access-system')).toContainText('Present credential');
  await expect(page.locator('#access-system')).toContainText('Verify permissions');
  await expect(page.locator('#access-system')).toContainText('Authorise access');
  await expect(page.locator('#access-system')).toContainText('Control the entrance');
  await page.locator('[data-demo-step="2"]').click();
  await expect(page.locator('[data-entry-demo]')).toHaveAttribute('data-active-step', '2');
  await expect(page.locator('[data-demo-status-label].is-active')).toContainText('Access authorised');
  await page.getByRole('button', { name: 'Next sequence step' }).click();
  await expect(page.locator('[data-demo-step="3"]')).toHaveAttribute('aria-pressed', 'true');

  await expect(page.locator('#access-introduction')).toContainText('Designed around the way your building works.');
  await page.locator('[data-project-choice="upgrade"]').click();
  await expect(page.locator('.selector-cta')).toHaveAttribute('href', '/contact?service=access-control&type=upgrade');
  await expect(page.locator('#approach a')).toHaveAttribute('href', '/contact?service=access-control');

  await expect(page.locator('details')).toHaveCount(7);
  await page.locator('details').first().locator('summary').click();
  await expect(page.locator('details').first()).toHaveAttribute('open', '');
  await expect(page.locator('details').first().locator('p')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(pageErrors).toHaveLength(0);
  await page.screenshot({ path: testInfo.outputPath('access-control.png'), fullPage: !testInfo.project.name.startsWith('mobile') });
});

test('access-control keeps the illustration controls usable with enlarged text', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/access-control');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  const buttons = page.locator('[data-hotspot-id]');
  await buttons.nth(1).click();
  const explanation = page.locator('#hero-hotspot-readout');
  await expect(explanation).toBeVisible();
  const lastButton = await buttons.last().boundingBox();
  const text = await explanation.boundingBox();
  expect(lastButton && text && lastButton.y + lastButton.height <= text.y).toBe(true);
  await buttons.last().click();
  await expect(explanation).toContainText('Access credential');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('access-control project choice follows the visitor into the enquiry form', async ({ page }) => {
  await page.goto('/access-control');
  await page.locator('[data-project-choice="upgrade"]').check();
  await page.locator('.selector-cta').click();
  await expect(page.locator('[data-service-choice="access-control"]')).toBeChecked();
  const upgrade = page.locator('input[name="type"][value="upgrade"]');
  await expect(upgrade).toBeChecked();
  const selectedColour = await upgrade.locator('..').evaluate(el => getComputedStyle(el).backgroundColor);
  const consultation = page.locator('input[name="type"][value="consultation"]');
  await consultation.check();
  await expect(consultation.locator('..')).toHaveCSS('background-color', selectedColour);
  await expect(upgrade.locator('..')).not.toHaveCSS('background-color', selectedColour);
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

test('home hero cycles typed phrases without shifting CTAs', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('[data-home-hero]');
  await expect(hero).toHaveAttribute('data-js-ready', 'true');
  const actionsBefore = await page.locator('.hero-actions').boundingBox();

  await expect(hero).toHaveAttribute('data-active-index', '1', { timeout: 6000 });
  await expect(page.locator('[data-typed-text]')).toHaveText('modernise your cloud.', { timeout: 4000 });

  const actionsAfter = await page.locator('.hero-actions').boundingBox();
  expect(actionsBefore && actionsAfter).toBeTruthy();
  expect(Math.abs(actionsAfter!.y - actionsBefore!.y)).toBeLessThanOrEqual(1);
});

test('home hero respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-home-hero]')).toHaveAttribute('data-js-ready', 'false');
  await expect(page.locator('[data-typed-caret]')).toBeHidden();
  await expect(page.locator('[data-typed-text]')).toHaveText('protect every entrance.');
});
