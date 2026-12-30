import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 360, height: 800 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 844, height: 390 }, // mobile landscape
] as const;

test('cloud solutions and IT infrastructure have no overflow or broken images across 10 viewports + landscape', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Explicitly exercises all target viewports once.');
  test.setTimeout(120_000);

  for (const route of ['/cloud-solutions', '/it-infrastructure'] as const) {
    for (const vp of VIEWPORTS) {
      const label = `${route} @ ${vp.width}x${vp.height}`;
      await page.setViewportSize(vp);
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        const maxY = document.documentElement.scrollHeight;
        for (let y = 0; y <= maxY; y += 600) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, 20));
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll('img')).filter((img) => {
          if (img.classList.contains('is-deferred') && img.dataset.loaded !== 'true') return false;
          let cur: Element | null = img;
          while (cur) {
            if (getComputedStyle(cur).display === 'none' || cur.hasAttribute('hidden')) return false;
            cur = cur.parentElement;
          }
          return true;
        });
        await Promise.all(
          imgs.map(
            (img) =>
              new Promise<void>((resolve) => {
                if (img.complete) return resolve();
                img.scrollIntoView({ behavior: 'instant', block: 'center' });
                const timer = setTimeout(resolve, 4000);
                img.addEventListener('load', () => { clearTimeout(timer); resolve(); }, { once: true });
                img.addEventListener('error', () => { clearTimeout(timer); resolve(); }, { once: true });
              }),
          ),
        );
        window.scrollTo({ top: 0, behavior: 'instant' });
      });

      const report = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        const broken = Array.from(document.querySelectorAll('img'))
          .filter((img) => {
            if (img.classList.contains('is-deferred') && img.dataset.loaded !== 'true') return false;
            let hidden = false;
            let cur: Element | null = img;
            while (cur) {
              if (getComputedStyle(cur).display === 'none' || cur.hasAttribute('hidden')) {
                hidden = true;
                break;
              }
              cur = cur.parentElement;
            }
            if (hidden) return false;
            return !img.complete || img.naturalWidth === 0;
          })
          .map((img) => img.getAttribute('src') || img.alt);
        return { overflow, broken };
      });
      expect(report.overflow, `${label} overflow`).toBeLessThanOrEqual(0);
      expect(report.broken, `${label} broken images`).toEqual([]);
    }
  }
});

test('cloud solutions and IT infrastructure follow the customer decision journey order', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once on desktop.');

  await page.goto('/cloud-solutions');
  const cloudOrder = await page.locator('.cloud-page > section').evaluateAll((els) =>
    els.map((el) => el.id || el.className.split(' ')[0]),
  );
  expect(cloudOrder).toEqual([
    'cloud-hero',
    'cloud-benefits',
    'cloud-introduction',
    'capabilities',
    'cloud-ecosystem',
    'cloud-commitments',
    'approach',
    'cloud-offer',
    'faq-section',
    'editorial-cta',
  ]);

  await page.goto('/it-infrastructure');
  const infraOrder = await page.locator('.infra-page > section').evaluateAll((els) =>
    els.map((el) => el.id || el.className.split(' ')[0]),
  );
  expect(infraOrder).toEqual([
    'infra-hero',
    'infra-benefits',
    'infrastructure-introduction',
    'capabilities',
    'interactive-screens',
    'floorplan',
    'infrastructure-quality',
    'approach',
    'scenarios',
    'infrastructure-offer',
    'faq-section',
    'editorial-cta',
  ]);
});

test('every project selector option on cloud and infrastructure preselects the Contact page', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once on desktop.');

  const cases = [
    { route: '/cloud-solutions', selector: '[data-cloud-selector]', service: 'cloud-solutions' },
    { route: '/it-infrastructure', selector: '[data-infra-selector]', service: 'it-infrastructure' },
  ] as const;

  for (const c of cases) {
    for (const type of ['new-installation', 'upgrade', 'consultation'] as const) {
      await page.goto(c.route, { waitUntil: 'networkidle' });
      await page.locator(`${c.selector} input[value="${type}"]`).check({ force: true });
      const cta = page.locator(`${c.selector} a.selector-cta`);
      await expect(cta).toHaveAttribute('href', `/contact?service=${c.service}&type=${type}`);
      await cta.click();
      await page.waitForURL(new RegExp(`/contact\\?service=${c.service}&type=${type}`));
      await expect(page.locator(`[data-service-choice="${c.service}"]`)).toBeChecked();
      await expect(page.getByRole('combobox', { name: 'Project type' })).toHaveValue(type);
    }
  }
});

test('cloud solutions and IT infrastructure capability and scenario links preselect Contact cleanly', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once on desktop.');

  await page.goto('/it-infrastructure');
  for (const cap of ['networking', 'wifi', 'structured-cabling'] as const) {
    await expect(page.locator(`#${cap} a.capability-link`)).toHaveAttribute(
      'href',
      `/contact?service=it-infrastructure&capability=${cap}`,
    );
  }
  await expect(page.locator('#cctv a.capability-link')).toHaveAttribute('href', '/access-control#cctv-installation');
  await expect(page.locator('#interactive-screens a.button--primary')).toHaveAttribute(
    'href',
    '/contact?service=it-infrastructure&capability=interactive-screens',
  );
  await expect(page.locator('#scenarios a[href="/contact?service=it-infrastructure&type=new-installation"]')).toBeVisible();
  await expect(page.locator('#scenarios a[href="/contact?service=it-infrastructure&type=upgrade"]')).toBeVisible();

  await page.goto('/contact?service=it-infrastructure&capability=structured-cabling');
  await expect(page.locator('[data-service-choice="it-infrastructure"]')).toBeChecked();
  await expect(page.locator('[data-capability-badge]')).toContainText(/structured cabling/i);
});

test('cloud solutions and IT infrastructure remain stable under Arabic RTL direction', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop' && testInfo.project.name !== 'mobile', 'Representative desktop and mobile RTL checks.');

  for (const route of ['/cloud-solutions', '/it-infrastructure'] as const) {
    await page.goto(route, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      document.documentElement.dir = 'rtl';
      await document.fonts.ready;
    });
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${route} RTL overflow`).toBeLessThanOrEqual(0);
  }
});

test('cloud capability tabs fit without horizontal clipping at 768px tablet', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once at explicit 768px tablet width.');
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/cloud-solutions', { waitUntil: 'networkidle' });
  const tabs = page.locator('[data-cloud-capabilities] [data-capability-tab]');
  await expect(tabs).toHaveCount(6);
  const report = await tabs.evaluateAll((els) => {
    const tablist = document.querySelector('[data-capability-tablist]');
    const listRect = tablist ? tablist.getBoundingClientRect() : null;
    const clipped = els
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          id: el.getAttribute('data-capability-tab'),
          right: Math.round(r.right),
          listRight: listRect ? Math.round(listRect.right) : 0,
        };
      })
      .filter((item) => item.right > item.listRight + 1);
    return {
      overflowX: tablist ? tablist.scrollWidth - tablist.clientWidth : 0,
      clipped,
    };
  });
  expect(report.overflowX, 'tablet tablist horizontal overflow').toBeLessThanOrEqual(1);
  expect(report.clipped, 'clipped tablet capability tabs').toEqual([]);
});

test('desktop visible images on cloud and infrastructure avoid low-resolution upscaling', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once at 1440x900 desktop.');
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const route of ['/cloud-solutions', '/it-infrastructure'] as const) {
    await page.goto(route, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      for (let y = 0; y <= document.documentElement.scrollHeight; y += 500) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 40));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
    const upscaled = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLImageElement>('main img'))
        .filter((img) => {
          if (img.classList.contains('is-deferred') && img.dataset.loaded !== 'true') return false;
          let cur: Element | null = img;
          while (cur) {
            const cs = getComputedStyle(cur);
            if (cs.display === 'none' || cs.visibility === 'hidden' || cur.hasAttribute('hidden')) return false;
            cur = cur.parentElement;
          }
          return img.getBoundingClientRect().width > 0;
        })
        .map((img) => {
          const w = img.getBoundingClientRect().width;
          return {
            src: img.currentSrc || img.getAttribute('src'),
            rendered: Math.round(w),
            natural: img.naturalWidth,
            ratio: Number((img.naturalWidth / w).toFixed(2)),
          };
        })
        .filter((item) => item.natural < item.rendered * 0.95),
    );
    expect(upscaled, `${route} upscaled images`).toEqual([]);
  }
});
