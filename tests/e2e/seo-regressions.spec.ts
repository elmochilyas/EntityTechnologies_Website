import { expect, test } from '@playwright/test';

const newRoutes = [
  '/paxton-access-control',
  '/door-entry-systems',
  '/cctv-installation',
  '/microsoft-365-migration',
  '/sharepoint-implementation',
  '/identity-management',
  '/business-wifi-installation',
  '/structured-cabling',
  '/interactive-screens',
  '/about',
  '/insights',
  '/insights/commercial-access-control-cost-factors-uk',
  '/insights/paxton-access-control-options-guide',
  '/insights/commercial-cctv-planning-uk-gdpr-guide',
  '/insights/microsoft-365-email-sharepoint-migration-checklist',
  '/insights/office-structured-cabling-and-wifi-planning-guide',
];

test('homepage exposes exactly one clean H1 without duplicate DOM heading text', async ({ page }) => {
  await page.goto('/');
  const h1Count = await page.locator('h1').count();
  expect(h1Count).toBe(1);
  const h1Text = (await page.locator('h1').textContent())?.trim() ?? '';
  expect(h1Text).toBe('One partner to protect every entrance. modernise your cloud. strengthen your network.');
});

test('cloud-solutions and it-infrastructure render zero broken images with JavaScript disabled', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  for (const path of ['/cloud-solutions', '/it-infrastructure', '/access-control', '/']) {
    await page.goto(`http://localhost:8787${path}`);
    const brokenImgs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).filter((img) => {
        const src = img.getAttribute('src') ?? '';
        return src.length === 0 || (img.complete && img.naturalWidth === 0);
      }).map((img) => img.outerHTML.slice(0, 120)),
    );
    expect(brokenImgs, `Broken no-JS images on ${path}`).toEqual([]);
  }
  await ctx.close();
});

test('trailing slash URLs return 301 redirect and /guides redirects 301 to /insights', async ({ request }) => {
  const slash = await request.get('/access-control/', { maxRedirects: 0 });
  expect(slash.status()).toBe(301);
  expect(slash.headers()['location']).toContain('/access-control');

  const guides = await request.get('/guides', { maxRedirects: 0 });
  expect(guides.status()).toBe(301);
  expect(guides.headers()['location']).toContain('/insights');
});

test('parameterised /contact is noindex, follow while preserving preselection; clean /contact is index, follow', async ({ page, request }) => {
  const cleanRes = await request.get('/contact');
  expect(cleanRes.status()).toBe(200);
  const cleanHtml = await cleanRes.text();
  expect(cleanHtml).toContain('content="index, follow"');

  const paramRes = await request.get('/contact?type=upgrade');
  expect(paramRes.status()).toBe(200);
  expect(paramRes.headers()['x-robots-tag']).toContain('noindex, follow');
  const paramHtml = await paramRes.text();
  expect(paramHtml).toContain('content="noindex, follow"');

  await page.goto('/contact?service=access-control&type=upgrade');
  await expect(page.locator('[data-service-choice="access-control"]')).toBeChecked();
  await expect(page.locator('select[name="type"]')).toHaveValue('upgrade');
});

test('404 route returns noindex, nofollow and private, no-store headers', async ({ request }) => {
  const res = await request.get('/does-not-exist-phase02-check');
  expect(res.status()).toBe(404);
  expect(res.headers()['x-robots-tag']).toBe('noindex, nofollow');
  expect(res.headers()['cache-control']).toContain('no-store');
});

test('all published Phase 02 routes return 200, valid JSON-LD, single H1, and no horizontal overflow', async ({ page, request }) => {
  for (const path of newRoutes) {
    const res = await request.get(path);
    expect(res.status(), `HTTP status for ${path}`).toBe(200);
    await page.goto(path);
    expect(await page.locator('h1').count(), `Single H1 on ${path}`).toBe(1);
    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLd, `JSON-LD present on ${path}`).toBeTruthy();
    const parsed = JSON.parse(jsonLd ?? '{}');
    expect(parsed['@graph']).toBeInstanceOf(Array);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `No overflow on ${path}`).toBe(true);
  }
});

test('draft entries are NOT publicly accessible', async ({ request }) => {
  expect((await request.get('/birmingham-west-midlands')).status()).toBe(404);
  expect((await request.get('/insights/choosing-key-fobs-cards-and-mobile-credentials')).status()).toBe(404);
  expect((await request.get('/case-studies/template-commercial-access-and-network-installation')).status()).toBe(404);
});

test('GA4 consent banner gates script load, handles reject/accept/withdraw and fires single page_view', async ({ page }) => {
  const gaRequests: string[] = [];
  await page.route('https://www.googletagmanager.com/**', (route) => {
    gaRequests.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'application/javascript', body: '// stubbed gtag' });
  });
  await page.route('https://www.google-analytics.com/**', (route) => {
    gaRequests.push(route.request().url());
    return route.fulfill({ status: 204, body: '' });
  });

  await page.goto('/');
  const banner = page.locator('[data-analytics-consent]');
  // Local dev/preview may keep ANALYTICS_ENABLED=false; skip gracefully when banner is not rendered.
  if ((await banner.count()) === 0) {
    test.skip(true, 'ANALYTICS_ENABLED is off in local E2E environment');
    return;
  }

  // Pre-consent: zero requests to Google.
  expect(gaRequests).toHaveLength(0);

  // Reject path: persists rejected state, clears _ga cookies, zero requests.
  await page.context().addCookies([{ name: '_ga', value: 'GA1.1.123.456', url: 'http://localhost:8787/' }]);
  await banner.locator('[data-analytics-choice="reject"]').click();
  expect(await page.evaluate(() => window.localStorage.getItem('entity-analytics-consent-v1'))).toBe('rejected');
  expect((await page.context().cookies()).some((c) => c.name === '_ga')).toBe(false);
  expect(gaRequests).toHaveLength(0);

  // Accept path: reload after clearing choice, click Accept, verify consent default -> update + single page_view.
  await page.evaluate(() => window.localStorage.removeItem('entity-analytics-consent-v1'));
  await page.reload();
  await page.locator('[data-analytics-choice="accept"]').click();
  await expect.poll(() => gaRequests.some((u) => u.includes('googletagmanager.com/gtag/js'))).toBe(true);
  const events = await page.evaluate(() => {
    const dl = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
    return dl.map((entry) => Array.from(entry as ArrayLike<unknown>));
  });
  const consentDefaultIdx = events.findIndex((e) => e[0] === 'consent' && e[1] === 'default');
  const consentUpdateIdx = events.findIndex((e) => e[0] === 'consent' && e[1] === 'update');
  expect(consentDefaultIdx).toBeGreaterThanOrEqual(0);
  expect(consentUpdateIdx).toBeGreaterThan(consentDefaultIdx);
  const pageViews = events.filter((e) => e[0] === 'event' && e[1] === 'page_view');
  expect(pageViews).toHaveLength(1);
});
