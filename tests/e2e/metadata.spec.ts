import { expect, test } from '@playwright/test';

const routes = [
  ['/', 'Home'],
  ['/access-control', 'Access control'],
  ['/cloud-solutions', 'Cloud solutions'],
  ['/it-infrastructure', 'IT infrastructure'],
  ['/education', 'Education'],
  ['/contact', 'Contact'],
] as const;

for (const [route] of routes) {
  test(`${route} exposes canonical social metadata and structured data`, async ({ page }) => {
    await page.goto(route);
    const expectedCanonical = `http://localhost:8787${route === '/' ? '/' : route}`;
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', expectedCanonical);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', expectedCanonical);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /.+/);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /.+/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'http://localhost:8787/brand/entity-og-default.png');
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /Entity Technologies/);
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/site.webmanifest');
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', '/favicon.svg');
    const structuredData = await page.locator('script[type="application/ld+json"]').textContent();
    expect(structuredData).toBeTruthy();
    expect(JSON.parse(structuredData ?? '{}')).toMatchObject({ '@context': 'https://schema.org', '@graph': expect.any(Array) });
  });
}

test('local sitemap and robots policy are safe for non-production', async ({ request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()['content-type']).toContain('application/xml');
  const sitemapBody = await sitemap.text();
  expect(sitemapBody).toContain('<loc>http://localhost:8787/</loc>');
  expect(sitemapBody).toContain('<loc>http://localhost:8787/access-control</loc>');
  expect(sitemapBody).toContain('<loc>http://localhost:8787/education</loc>');
  expect(sitemapBody).not.toContain('privacy-policy');
  expect(sitemap.headers()['x-robots-tag']).toBe('noindex, nofollow');

  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Disallow: /');
  expect(await robots.text()).not.toContain('Sitemap:');
  expect(robots.headers()['x-robots-tag']).toBe('noindex, nofollow');
});
