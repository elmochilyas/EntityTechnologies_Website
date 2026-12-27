import { expect, test } from '@playwright/test';

const routes = ['/', '/access-control', '/cloud-solutions', '/it-infrastructure', '/contact', '/privacy-policy'] as const;

test('seeded sections fit below the sticky header on a laptop', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'This check uses a laptop viewport.');
  const viewports = [
    { width: 1366, height: 768 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
  ] as const;

  for (const vp of viewports) {
    await page.setViewportSize(vp);
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('main h1')).toBeVisible();
      const report = await page.evaluate(async (currentRoute) => {
        await document.fonts.ready;
        const available = innerHeight - document.querySelector('header.site-header')!.getBoundingClientRect().height;
        const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section, main > article'));

        const pairedClasses = new Map<string, string>([
          ['access-hero', 'access-benefits'],
          ['cloud-hero', 'cloud-benefits'],
          ['infra-hero', 'infra-benefits'],
        ]);
        const pairedSecondClasses = new Set(pairedClasses.values());

        const oversized: Array<{ section: string; height: number; available: number }> = [];
        const undersized: Array<{ section: string; height: number; available: number }> = [];

        for (let i = 0; i < sections.length; i += 1) {
          const section = sections[i]!;
          const label = section.id || section.className;
          const isMultiRow = currentRoute === '/it-infrastructure' && section.id === 'capabilities';
          const isHomeEditorial = currentRoute === '/' && section.id !== 'home';

          if (section.offsetHeight > available + 1 && !isMultiRow && !isHomeEditorial) {
            oversized.push({ section: label, height: section.offsetHeight, available });
          }

          const firstClass = Array.from(pairedClasses.keys()).find((cls) => section.classList.contains(cls));
          if (firstClass) {
            const partnerClass = pairedClasses.get(firstClass)!;
            const next = sections[i + 1];
            const pairHeight = next && next.classList.contains(partnerClass)
              ? section.offsetHeight + next.offsetHeight
              : section.offsetHeight;
            if (pairHeight < available - 2) {
              undersized.push({ section: `${label}+${partnerClass}`, height: pairHeight, available });
            }
            if (pairHeight > available + 2) {
              oversized.push({ section: `${label}+${partnerClass}`, height: pairHeight, available });
            }
            continue;
          }

          if (Array.from(pairedSecondClasses).some((cls) => section.classList.contains(cls))) {
            continue;
          }

          if (!isMultiRow && !isHomeEditorial && section.offsetHeight < available - 1) {
            undersized.push({ section: label, height: section.offsetHeight, available });
          }
        }

        return { oversized, undersized };
      }, route);
      expect(report.oversized, `${route} @ ${vp.width}x${vp.height} oversized`).toEqual([]);
      expect(report.undersized, `${route} @ ${vp.width}x${vp.height} undersized`).toEqual([]);
    }
  }
});

test('it-infrastructure editorial capabilities have balanced proportions and spacing', async ({ page }) => {
  await page.goto('/it-infrastructure');
  const ids = ['networking', 'wifi', 'structured-cabling', 'cctv'] as const;
  for (const id of ids) {
    await expect(page.locator(`#capabilities #${id}`)).toBeVisible();
  }
  const metrics = await page.evaluate(async (rowIds) => {
    await document.fonts.ready;
    const headerH = document.querySelector('header.site-header')?.getBoundingClientRect().height ?? 0;
    const available = innerHeight - headerH;
    const isDesktop = innerWidth >= 960;
    const rows = rowIds.map((id) => {
      const el = document.getElementById(id)!;
      const r = el.getBoundingClientRect();
      return { id, height: Math.round(r.height), width: Math.round(r.width) };
    });
    return {
      available,
      isDesktop,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      rows,
    };
  }, ids);
  expect(metrics.overflow).toBeLessThanOrEqual(0);
  if (metrics.isDesktop) {
    for (const row of metrics.rows) {
      expect(row.height, `${row.id} editorial row should stay compact`).toBeLessThanOrEqual(metrics.available);
      expect(row.height, `${row.id} editorial row should not collapse`).toBeGreaterThanOrEqual(260);
    }
  }
});

test('public routes have published pages, navigation and no horizontal overflow', async ({ page }, testInfo) => {
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator('header.site-header')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), route).toBe(true);
    if (route !== '/privacy-policy') await expect(page.getByRole('link', { name: 'Contact', exact: true }).first()).toHaveAttribute('href', '/contact');
  }
  await page.goto('/cloud-solutions');
  await page.screenshot({ path: testInfo.outputPath('cloud-solutions.png'), fullPage: true });
});

test('cloud solutions renders all five capabilities and supports the selector keyboard interaction', async ({ page }, testInfo) => {
  await page.goto('/cloud-solutions');
  const ids = ['microsoft-365', 'cloud-migrations', 'business-email', 'sharepoint', 'identity-management', 'cloud-support'];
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
  await expect(page.locator('#floorplan')).toContainText('See your infrastructure in action.');
  await expect(page.locator('[data-layer-trigger]')).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'Discuss a new installation' })).toHaveAttribute('href', '/contact?service=it-infrastructure&type=new-installation');
  await expect(page.getByRole('link', { name: 'Discuss an upgrade' })).toHaveAttribute('href', '/contact?service=it-infrastructure&type=upgrade');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('it-infrastructure.png'), fullPage: !testInfo.project.name.startsWith('mobile') });
});

test('contact route provides two-step guided enquiry with contextual prefill and honest submission state', async ({ page }, testInfo) => {
  await page.goto('/contact');
  await expect(page.getByText('Direct contact details will appear here after owner approval.')).toHaveCount(0);
  await expect(page.locator('#step-1-heading')).toContainText('What can we help you with?');
  await page.locator('[data-step-next]').click();
  await expect(page.locator('[data-field-error="services"]')).toContainText('Please choose at least one service area');

  await page.goto('/contact?service=access-control&capability=magnetic-locks&type=upgrade');
  await expect(page.locator('[data-service-choice="access-control"]')).toBeChecked();
  await expect(page.locator('input[name="type"][value="upgrade"]')).toBeChecked();
  await expect(page.locator('[data-capability-badge]')).toContainText('Magnetic locks');

  // Mutual exclusivity with "I'm not sure yet" and multi-service selection
  await page.locator('[data-service-choice="cloud-solutions"]').check();
  await expect(page.locator('[data-service-choice="access-control"]')).toBeChecked();
  await page.locator('[data-unsure-choice="true"]').check();
  await expect(page.locator('[data-service-choice="access-control"]')).not.toBeChecked();
  await page.locator('[data-service-choice="cloud-solutions"]').check();
  await expect(page.locator('[data-unsure-choice="true"]')).not.toBeChecked();

  await page.locator('#enquiry-message').fill('Looking at Microsoft 365 consolidation.');
  await page.locator('[data-step-next]').click();
  await expect(page.locator('#step-2-heading')).toContainText('How can we reach you?');
  await expect(page.locator('[data-summary-text]')).toContainText('Cloud Solutions');

  await expect(page.locator('#enquiry-phone')).toBeVisible();
  await expect(page.locator('#enquiry-location')).toBeVisible();
  await expect(page.locator('input[name="preferredContact"][value="either"]')).toBeChecked();
  await page.locator('#enquiry-full-name').focus();
  await page.locator('#enquiry-full-name').blur();
  await expect(page.locator('[data-field-error="fullName"]')).toContainText('Please enter your full name.');
  await page.locator('#enquiry-email').fill('invalid-email');
  await page.locator('#enquiry-email').blur();
  await expect(page.locator('[data-field-error="email"]')).toContainText('Please enter a valid email address.');

  // Selecting Telephone as preferred contact requires a telephone number
  await page.locator('input[name="preferredContact"][value="phone"]').check();
  await page.locator('#enquiry-phone').focus();
  await page.locator('#enquiry-phone').blur();
  await expect(page.locator('[data-field-error="phone"]')).toContainText('telephone number');
  await page.locator('#enquiry-phone').fill('07999 090222');
  await page.locator('#enquiry-phone').blur();
  await expect(page.locator('[data-field-error="phone"]')).toBeHidden();

  await page.locator('#enquiry-full-name').fill('Test visitor');
  await page.locator('#enquiry-email').fill('visitor@example.invalid');
  await page.locator('#enquiry-email').blur();
  await page.locator('#enquiry-location').fill('10 High Street, Manchester');
  await expect(page.locator('[data-field-error="fullName"]')).toBeHidden();
  await expect(page.locator('[data-field-error="email"]')).toBeHidden();

  await page.locator('[data-step-back]').click();
  await expect(page.locator('#enquiry-message')).toHaveValue('Looking at Microsoft 365 consolidation.');
  await page.locator('[data-step-next]').click();
  await expect(page.locator('#enquiry-full-name')).toHaveValue('Test visitor');
  await expect(page.locator('#enquiry-location')).toHaveValue('10 High Street, Manchester');
  await expect(page.locator('#submission-blocker-note')).toContainText('temporarily paused pending final privacy approval');
  await expect(page.locator('[data-enquiry-success]')).toBeHidden();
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
  await expect(page.locator('main h1')).toContainText('That page is not part of the route.');
});
