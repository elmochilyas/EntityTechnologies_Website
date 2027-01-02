import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const targetWidths = [320, 360, 375, 390, 430, 768, 1024, 1280, 1366, 1440, 1920] as const;

test('education page returns 200, renders all 7 sections, 4 audiences, 7 services and working deep links', async ({ page, request }) => {
  const consoleErrors: string[] = [];
  const cspViolations: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(err.message));

  const res = await request.get('/education');
  expect(res.status()).toBe(200);

  const trailing = await request.get('/education/', { maxRedirects: 0 });
  expect(trailing.status()).toBe(301);
  expect(trailing.headers()['location']).toContain('/education');

  await page.goto('/education');
  await page.evaluate(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      (window as unknown as { __cspViolations?: string[] }).__cspViolations = [
        ...((window as unknown as { __cspViolations?: string[] }).__cspViolations ?? []),
        `${event.violatedDirective}: ${event.blockedURI}`,
      ];
    });
  });

  // Single H1 and exact copy
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Supporting Schools, Academies and Multi-Academy Trusts');
  await expect(page.getByText('Smarter technology for connected learning.')).toBeVisible();

  // All 7 sections present
  await expect(page.locator('[data-education-hero]')).toBeVisible();
  await expect(page.locator('.education-benefits li')).toHaveCount(4);
  await expect(page.locator('#education-introduction')).toBeVisible();
  await expect(page.locator('#who-we-support [data-audience-id]')).toHaveCount(4);
  await expect(page.locator('#education-services [data-education-service]')).toHaveCount(7);
  await expect(page.locator('#approach .stage-card')).toHaveCount(4);
  await expect(page.locator('.editorial-cta')).toBeVisible();

  // Audience cards have no artificial links
  await expect(page.locator('#who-we-support [data-audience-id] a')).toHaveCount(0);

  // Every visible image loaded with naturalWidth > 0 (EditorialCta hides decorative media on <=860px)
  const brokenImages = await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('main img')).filter((img) => {
      const style = window.getComputedStyle(img);
      const parent = img.parentElement ? window.getComputedStyle(img.parentElement) : null;
      return style.display !== 'none' && (!parent || parent.display !== 'none');
    });
    for (const img of imgs) {
      img.scrollIntoView({ behavior: 'instant', block: 'center' });
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          img.addEventListener('load', () => resolve(), { once: true });
          img.addEventListener('error', () => resolve(), { once: true });
          setTimeout(resolve, 6000);
        });
      }
    }
    return imgs.filter((img) => img.naturalWidth === 0).map((img) => img.getAttribute('src'));
  });
  expect(brokenImages).toEqual([]);

  // All 7 service links resolve to HTTP 200 and matching anchors exist
  const serviceHrefs = await page.locator('#education-services a.edu-service-link').evaluateAll((links) =>
    links.map((a) => a.getAttribute('href') ?? ''),
  );
  expect(serviceHrefs).toHaveLength(7);
  for (const href of serviceHrefs) {
    const [pathPart, hashPart] = href.split('#');
    const targetRes = await request.get(pathPart || '/');
    expect(targetRes.status(), `Service link ${href}`).toBe(200);
    if (hashPart) {
      const html = await targetRes.text();
      expect(html, `Anchor #${hashPart} on ${pathPart}`).toContain(`id="${hashPart}"`);
    }
  }

  // No CSP or console errors
  const collectedCsp = await page.evaluate(
    () => (window as unknown as { __cspViolations?: string[] }).__cspViolations ?? [],
  );
  expect([...cspViolations, ...collectedCsp]).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('navigation shows active Education link on desktop and mobile', async ({ page }) => {
  await page.goto('/education');
  const vpWidth = page.viewportSize()?.width ?? 1280;
  if (vpWidth <= 960) {
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    const activeLink = page.locator('[data-mobile-navigation] a[href="/education"]');
    await expect(activeLink).toBeVisible();
    await expect(activeLink).toHaveAttribute('aria-current', 'page');
  } else {
    const activeLink = page.locator('.desktop-nav a[href="/education"]');
    await expect(activeLink).toBeVisible();
    await expect(activeLink).toHaveAttribute('aria-current', 'page');
  }
  const footerLink = page.locator('footer a[href="/education"]');
  await expect(footerLink).toHaveAttribute('aria-current', 'page');
});

test('education CTAs route to /contact?sector=education with Education option tile checked and org type select', async ({ page }) => {
  await page.goto('/education');
  const heroPrimary = page.locator('[data-education-hero] a.button--primary');
  await expect(heroPrimary).toHaveAttribute('href', '/contact?sector=education');
  await heroPrimary.click();

  await expect(page).toHaveURL(/\/contact\?sector=education/);
  const eduTile = page.locator('[data-sector-choice="education"]');
  await expect(eduTile).toBeChecked();
  await expect(page.locator('#enquiry-org-type')).toBeVisible();

  // Sector must NOT preselect any technical service
  await expect(page.locator('[data-service-choice="access-control"]')).not.toBeChecked();
  await expect(page.locator('[data-service-choice="cloud-solutions"]')).not.toBeChecked();
  await expect(page.locator('[data-service-choice="it-infrastructure"]')).not.toBeChecked();

  // Proceeding with ONLY Education works and keeps Education (+ org type) in Step 2 summary
  await page.locator('#enquiry-org-type').selectOption('multi-academy-trust');
  await page.locator('[data-step-next]').click();
  await expect(page.locator('[data-summary-text]')).toContainText('Education (Multi-Academy Trust)');

  // Selecting an additional technical service appends it cleanly
  await page.locator('[data-step-edit]').click();
  await page.locator('[data-service-choice="it-infrastructure"]').check();
  await page.locator('[data-step-next]').click();
  await expect(page.locator('[data-summary-text]')).toContainText('Education (Multi-Academy Trust)');
  await expect(page.locator('[data-summary-text]')).toContainText('IT Infrastructure');

  // Selecting Education + Multiple Services keeps only those two checked (not individual services)
  await page.locator('[data-step-edit]').click();
  await page.locator('[data-service-aggregate]').check();
  await expect(eduTile).toBeChecked();
  await expect(page.locator('[data-service-aggregate]')).toBeChecked();
  for (const value of ['access-control', 'cloud-solutions', 'it-infrastructure']) {
    await expect(page.locator(`[data-service-choice="${value}"]`)).not.toBeChecked();
  }
  await page.locator('[data-step-next]').click();
  await expect(page.locator('[data-summary-text]')).toContainText('Education (Multi-Academy Trust)');
  await expect(page.locator('[data-summary-text]')).toContainText('Multiple Services');

  // Unchecking Education tile hides Organisation type cleanly
  await page.locator('[data-step-edit]').click();
  await eduTile.uncheck();
  await expect(page.locator('#enquiry-org-type')).toBeHidden();

  // Toggling Education directly on /contact reveals Organisation type in place
  await page.goto('/contact');
  await expect(page.locator('#enquiry-org-type')).toBeHidden();
  await page.locator('[data-sector-choice="education"]').check();
  await expect(page.locator('#enquiry-org-type')).toBeVisible();
});

test('education page keeps balanced section sizing across desktop, laptop and mobile', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Explicit viewport sizing checks run once from desktop project.');

  for (const vp of [
    { width: 1366, height: 768 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
  ]) {
    await page.setViewportSize(vp);
    await page.goto('/education', { waitUntil: 'networkidle' });
    const metrics = await page.evaluate(() => {
      const headerH = document.querySelector('header.site-header')?.getBoundingClientRect().height ?? 75;
      const available = window.innerHeight - headerH;
      const h = (sel: string) => document.querySelector<HTMLElement>(sel)?.getBoundingClientRect().height ?? 0;
      return {
        available,
        heroPlusBenefits: h('.education-hero') + h('.education-benefits'),
        introH: h('#education-introduction'),
        audiencesH: h('#who-we-support'),
        servicesH: h('#education-services'),
        processH: h('#approach'),
      };
    });
    expect(Math.abs(metrics.heroPlusBenefits - metrics.available), `${vp.width}x${vp.height} hero + benefits`).toBeLessThanOrEqual(4);
    for (const [name, height] of [
      ['intro', metrics.introH],
      ['audiences', metrics.audiencesH],
      ['services', metrics.servicesH],
      ['process', metrics.processH],
    ] as const) {
      expect(height, `${vp.width}x${vp.height} ${name} fills viewport`).toBeGreaterThanOrEqual(metrics.available - 2);
      expect(height, `${vp.width}x${vp.height} ${name} stays framed`).toBeLessThanOrEqual(metrics.available + 160);
    }
  }

  for (const vp of [
    { width: 390, height: 844 },
    { width: 320, height: 568 },
  ]) {
    await page.setViewportSize(vp);
    await page.goto('/education', { waitUntil: 'networkidle' });
    const mobile = await page.evaluate(() => {
      const actionBottom = document.querySelector<HTMLElement>('[data-education-hero] .button--primary')?.getBoundingClientRect().bottom ?? Infinity;
      const visualTop = document.querySelector<HTMLElement>('[data-education-hero] .hero-media')?.getBoundingClientRect().top ?? Infinity;
      const overflow = document.documentElement.scrollWidth > window.innerWidth;
      return { actionBottom, visualTop, overflow };
    });
    expect(mobile.actionBottom, `${vp.width}x${vp.height} primary CTA visible`).toBeLessThan(568);
    expect(mobile.visualTop, `${vp.width}x${vp.height} hero photo near top`).toBeLessThan(540);
    expect(mobile.overflow, `${vp.width}x${vp.height} overflow`).toBe(false);
  }
});

test('education page passes WCAG 2.2 AA axe-core scan', async ({ page }) => {
  await page.goto('/education');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test('education page has zero horizontal overflow across all 11 widths and mobile landscape', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Responsive sweep runs once from desktop project.');
  for (const width of targetWidths) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    await page.goto('/education');
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth, `width=${width}`).toBeLessThanOrEqual(overflow.innerWidth);
  }
  for (const vp of [{ width: 844, height: 390 }, { width: 667, height: 375 }]) {
    await page.setViewportSize(vp);
    await page.goto('/education');
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth, `landscape ${vp.width}x${vp.height}`).toBeLessThanOrEqual(overflow.innerWidth);
  }
});
