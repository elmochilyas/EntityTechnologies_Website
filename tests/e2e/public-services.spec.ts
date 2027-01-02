import { expect, test } from '@playwright/test';

const routes = ['/', '/access-control', '/cloud-solutions', '/it-infrastructure', '/education', '/contact', '/privacy-policy'] as const;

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
        const headerHeight = document.querySelector('header.site-header')!.getBoundingClientRect().height;
        const compactFooterHeight =
          currentRoute === '/contact'
            ? (document.querySelector<HTMLElement>('.footer-slim')?.getBoundingClientRect().height ?? 0)
            : 0;
        const available = innerHeight - headerHeight - compactFooterHeight;
        const sections = Array.from(
          document.querySelectorAll<HTMLElement>(
            'main > section, main > article, main > .access-page > section, main > .cloud-page > section, main > .infra-page > section, main > .education-page > section',
          ),
        );

        const pairedClasses = new Map<string, string>([
          ['access-hero', 'access-benefits'],
          ['cloud-hero', 'cloud-benefits'],
          ['infra-hero', 'infra-benefits'],
          ['education-hero', 'education-benefits'],
        ]);
        const pairedSecondClasses = new Set(pairedClasses.values());

        const oversized: Array<{ section: string; height: number; available: number }> = [];
        const undersized: Array<{ section: string; height: number; available: number }> = [];

        for (let i = 0; i < sections.length; i += 1) {
          const section = sections[i]!;
          const label = section.id || section.className;
          const isMultiRow =
            (currentRoute === '/it-infrastructure' && section.id === 'capabilities') ||
            (currentRoute === '/access-control' && section.id === 'access-control-equipment');
          // The home page and refined service pages use natural editorial section heights.
          // Service pages still check the hero + benefits pair below so the first viewport stays exact.
          const isHomeEditorial =
            (currentRoute === '/' && section.id !== 'home') ||
            currentRoute === '/access-control' ||
            currentRoute === '/cloud-solutions' ||
            currentRoute === '/it-infrastructure' ||
            currentRoute === '/education';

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

test('access premises keeps its gallery and action inside a laptop viewport', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'This check uses desktop viewports.');
  for (const viewport of [{ width: 1366, height: 768 }, { width: 1917, height: 1000 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/access-control');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('.access-premises');
    const available = await page.evaluate(() => innerHeight - document.querySelector('header.site-header')!.getBoundingClientRect().height);
    expect(await section.evaluate((element) => element.getBoundingClientRect().height)).toBeLessThanOrEqual(available);
    await expect(section.locator('details')).toHaveCount(0);
    await expect(section.getByRole('list', { name: 'Planning considerations' })).toBeVisible();
    await expect(section.getByText('Visitor flow')).toBeVisible();
    await expect(section.getByRole('link', { name: 'Discuss your access requirements' })).toBeVisible();
  }
});

test('access security solutions fits a laptop viewport and binds copy to each card', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once across explicit desktop, tablet and mobile viewports.');

  for (const [width, height] of [[1366, 768], [1440, 900], [1920, 1080], [1024, 768], [768, 1024], [390, 844]] as const) {
    const label = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await page.goto('/access-control');
    await page.evaluate(() => document.fonts.ready);

    const metrics = await page.evaluate(() => {
      const header = document.querySelector('header.site-header')!.getBoundingClientRect().height;
      const section = document.querySelector<HTMLElement>('[data-access-solutions]')!;
      const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-access-solutions] .solution-feature')).map((card) => {
        const cardBox = card.getBoundingClientRect();
        const media = card.querySelector('.solution-feature__media')!.getBoundingClientRect();
        const body = card.querySelector('.solution-feature__body')!.getBoundingClientRect();
        const cta = card.querySelector('.solution-feature__cta')!.getBoundingClientRect();
        return {
          card: { top: cardBox.top, bottom: cardBox.bottom, left: cardBox.left, right: cardBox.right, height: cardBox.height },
          media: { top: media.top, bottom: media.bottom, left: media.left, right: media.right },
          body: { top: body.top, bottom: body.bottom, left: body.left, right: body.right },
          cta: { top: cta.top, bottom: cta.bottom },
        };
      });
      return {
        available: innerHeight - header,
        sectionHeight: section.getBoundingClientRect().height,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        cards,
      };
    });

    expect(metrics.overflow, `${label}: no horizontal overflow`).toBeLessThanOrEqual(0);
    expect(metrics.cards, `${label}: both solution cards render`).toHaveLength(2);
    if (width >= 768) {
      expect(metrics.sectionHeight, `${label}: security solutions fits below the sticky header`).toBeLessThanOrEqual(metrics.available);
    }
    expect(Math.abs(metrics.cards[0]!.card.height - metrics.cards[1]!.card.height), `${label}: solution cards match height`).toBeLessThanOrEqual(1);

    for (const [index, card] of metrics.cards.entries()) {
      expect(card.media.top, `${label}: card ${index + 1} media starts inside card`).toBeGreaterThanOrEqual(card.card.top - 1);
      expect(card.media.left, `${label}: card ${index + 1} media stays inside card`).toBeGreaterThanOrEqual(card.card.left - 1);
      expect(card.media.right, `${label}: card ${index + 1} media stays inside card`).toBeLessThanOrEqual(card.card.right + 1);
      expect(Math.abs(card.body.top - card.media.bottom), `${label}: card ${index + 1} copy attaches to its image`).toBeLessThanOrEqual(2);
      expect(card.body.left, `${label}: card ${index + 1} copy stays inside card`).toBeGreaterThanOrEqual(card.card.left - 1);
      expect(card.body.right, `${label}: card ${index + 1} copy stays inside card`).toBeLessThanOrEqual(card.card.right + 1);
      expect(card.body.bottom, `${label}: card ${index + 1} copy stays inside card`).toBeLessThanOrEqual(card.card.bottom + 1);
      expect(card.cta.top, `${label}: card ${index + 1} CTA sits inside its body`).toBeGreaterThanOrEqual(card.body.top - 1);
      expect(card.cta.bottom, `${label}: card ${index + 1} CTA stays inside its card`).toBeLessThanOrEqual(card.card.bottom + 1);
    }
  }
});

test('access cctv installation fits a laptop viewport and binds copy to each card', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once across explicit desktop, tablet and mobile viewports.');

  for (const [width, height] of [[1366, 768], [1440, 900], [1920, 1080], [1024, 768], [768, 1024], [390, 844]] as const) {
    const label = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await page.goto('/access-control');
    await page.evaluate(() => document.fonts.ready);

    const metrics = await page.evaluate(() => {
      const header = document.querySelector('header.site-header')!.getBoundingClientRect().height;
      const section = document.querySelector<HTMLElement>('#cctv-installation')!;
      const cards = Array.from(document.querySelectorAll<HTMLElement>('#cctv-installation .cctv-card')).map((card) => {
        const cardBox = card.getBoundingClientRect();
        const media = card.querySelector('.cctv-card__media')!.getBoundingClientRect();
        const body = card.querySelector('.cctv-card__body')!.getBoundingClientRect();
        const heading = card.querySelector('h3')!.getBoundingClientRect();
        const paragraph = card.querySelector('p')!.getBoundingClientRect();
        return {
          card: { top: cardBox.top, bottom: cardBox.bottom, left: cardBox.left, right: cardBox.right, height: cardBox.height },
          media: { top: media.top, bottom: media.bottom, left: media.left, right: media.right },
          body: { top: body.top, bottom: body.bottom, left: body.left, right: body.right },
          heading: { top: heading.top, bottom: heading.bottom },
          paragraph: { top: paragraph.top, bottom: paragraph.bottom },
        };
      });
      const benefitTops = Array.from(document.querySelectorAll<HTMLElement>('#cctv-installation .cctv-benefit')).map((item) => item.getBoundingClientRect().top);
      const footer = document.querySelector<HTMLElement>('#cctv-installation .cctv-footer')!.getBoundingClientRect();
      const note = document.querySelector<HTMLElement>('#cctv-installation .cctv-footer__note')!.getBoundingClientRect();
      const cta = document.querySelector<HTMLElement>('#cctv-installation .cctv-footer .button')!.getBoundingClientRect();
      return {
        available: innerHeight - header,
        sectionHeight: section.getBoundingClientRect().height,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        cards,
        benefitTops,
        footer: { top: footer.top, bottom: footer.bottom },
        note: { top: note.top, bottom: note.bottom, left: note.left, right: note.right },
        cta: { top: cta.top, bottom: cta.bottom, left: cta.left, right: cta.right },
      };
    });

    expect(metrics.overflow, `${label}: no horizontal overflow`).toBeLessThanOrEqual(0);
    expect(metrics.cards, `${label}: all three CCTV cards render`).toHaveLength(3);
    if (width >= 1024) {
      expect(metrics.sectionHeight, `${label}: CCTV section fits below the sticky header`).toBeLessThanOrEqual(metrics.available);
    }

    for (const [index, card] of metrics.cards.entries()) {
      const isHorizontalThird = width >= 640 && width < 1024 && index === 2;
      expect(card.media.top, `${label}: card ${index + 1} media starts inside card`).toBeGreaterThanOrEqual(card.card.top - 1);
      expect(card.media.left, `${label}: card ${index + 1} media stays inside card`).toBeGreaterThanOrEqual(card.card.left - 1);
      expect(card.media.right, `${label}: card ${index + 1} media stays inside card`).toBeLessThanOrEqual(card.card.right + 1);
      if (isHorizontalThird) {
        expect(Math.abs(card.body.left - card.media.right), `${label}: card ${index + 1} copy attaches to its image`).toBeLessThanOrEqual(2);
      } else {
        expect(Math.abs(card.body.top - card.media.bottom), `${label}: card ${index + 1} copy attaches to its image`).toBeLessThanOrEqual(2);
      }
      expect(card.body.left, `${label}: card ${index + 1} copy stays inside card`).toBeGreaterThanOrEqual(card.card.left - 1);
      expect(card.body.right, `${label}: card ${index + 1} copy stays inside card`).toBeLessThanOrEqual(card.card.right + 1);
      expect(card.body.bottom, `${label}: card ${index + 1} copy stays inside card`).toBeLessThanOrEqual(card.card.bottom + 1);
      expect(card.heading.top, `${label}: card ${index + 1} heading sits in its body`).toBeGreaterThanOrEqual(card.body.top - 1);
      expect(card.paragraph.bottom, `${label}: card ${index + 1} description sits in its body`).toBeLessThanOrEqual(card.body.bottom + 1);
    }

    expect(metrics.benefitTops, `${label}: four CCTV benefits render`).toHaveLength(4);
    if (width >= 1024) {
      expect(Math.max(...metrics.benefitTops) - Math.min(...metrics.benefitTops), `${label}: CCTV benefits share one row`).toBeLessThanOrEqual(1);
    }
    expect(metrics.cta.top, `${label}: CCTV CTA sits inside the footer`).toBeGreaterThanOrEqual(metrics.footer.top - 1);
    expect(metrics.cta.bottom, `${label}: CCTV CTA stays inside the footer`).toBeLessThanOrEqual(metrics.footer.bottom + 1);
    expect(metrics.note.left, `${label}: CCTV note starts inside viewport`).toBeGreaterThanOrEqual(0);
    expect(metrics.note.right, `${label}: CCTV note stays inside viewport`).toBeLessThanOrEqual(width);
    expect(metrics.cta.right, `${label}: CCTV CTA stays inside viewport`).toBeLessThanOrEqual(width);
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
    const isHorizontalDesktop = innerWidth >= 1121;
    const isTabletStacked = innerWidth >= 768 && innerWidth < 1121;
    const rows = rowIds.map((id) => {
      const el = document.getElementById(id)!;
      const r = el.getBoundingClientRect();
      return { id, height: Math.round(r.height), width: Math.round(r.width) };
    });
    return {
      available,
      isHorizontalDesktop,
      isTabletStacked,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      rows,
    };
  }, ids);
  expect(metrics.overflow).toBeLessThanOrEqual(0);
  if (metrics.isHorizontalDesktop) {
    for (const row of metrics.rows) {
      expect(row.height, `${row.id} capability card should stay compact`).toBeLessThanOrEqual(420);
      expect(row.height, `${row.id} capability card should not collapse`).toBeGreaterThanOrEqual(180);
    }
  } else if (metrics.isTabletStacked) {
    for (const row of metrics.rows) {
      expect(row.height, `${row.id} stacked tablet capability card should stay compact`).toBeLessThanOrEqual(540);
      expect(row.height, `${row.id} stacked tablet capability card should not collapse`).toBeGreaterThanOrEqual(260);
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
    await expect(page.locator('header a[href="/contact"]').first()).toHaveAttribute('href', '/contact');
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

test('contact route provides single-screen two-step enquiry with contextual prefill and honest submission state', async ({ page }, testInfo) => {
  await page.goto('/contact');
  await expect(page.getByText('Direct contact details will appear here after owner approval.')).toHaveCount(0);
  await expect(page.locator('#contact-page-heading')).toHaveText("Let's discuss your next project.");
  await expect(page.locator('.contact-intro__desc')).toHaveText("Tell us what you need. We'll take it from here.");
  await expect(page.locator('#contact-phone .why-contact__phone')).toHaveAttribute('href', 'tel:01213141218');
  await expect(page.locator('#contact-phone .why-contact__phone')).toContainText('01213141218');
  await expect(page.locator('#contact-phone .why-contact__email')).toHaveAttribute('href', 'mailto:enquiry@entitytechnologiesltd.co.uk');
  await expect(page.locator('.contact-why h2')).toHaveText('Why choose us?');
  await expect(page.locator('.why-list')).toContainText('Professional installation');
  await expect(page.locator('.why-list')).toContainText('Tailored solutions');
  await expect(page.locator('.why-list')).toContainText('Clear delivery');
  await expect(page.locator('.why-list')).toContainText('Ongoing support');
  await expect(page.locator('.why-contact__phone')).toHaveAttribute('href', 'tel:01213141218');
  await expect(page.locator('#step-1-heading')).toContainText('What can we help you with?');
  const projectType = page.getByRole('combobox', { name: 'Project type' });
  await expect(projectType).toHaveValue('');
  await expect(projectType.locator('option')).toHaveText([
    'Select type', 'New installation', 'System upgrade', 'Consultation', 'Technical support', 'Other',
  ]);
  const serviceTiles = page.locator('.service-option');
  await expect(serviceTiles).toHaveCount(6);
  await expect(serviceTiles.locator('.service-option__title')).toHaveText([
    'Access Control',
    'Cloud Solutions',
    'IT Infrastructure',
    'Education',
    'Multiple Services',
    'Not Sure Yet',
  ]);
  const serviceCardHeight = await serviceTiles.first().evaluate((element) => element.getBoundingClientRect().height);
  expect(serviceCardHeight).toBeGreaterThanOrEqual(44);
  expect(serviceCardHeight).toBeLessThanOrEqual(80);

  await page.locator('[data-step-next]').click();
  await expect(page.locator('[data-field-error="services"]')).toContainText('Please choose at least one service area');

  await page.goto('/contact?service=access-control&capability=magnetic-locks&type=upgrade');
  await expect(page.locator('[data-service-choice="access-control"]')).toBeChecked();
  await expect(projectType).toHaveValue('upgrade');
  await projectType.selectOption('consultation');
  await expect(page.locator('[data-capability-badge]')).toContainText('Magnetic locks');

  // Not Sure Yet and Multiple Services are mutually exclusive; Multiple Services stands on its own.
  await page.locator('[data-unsure-choice="true"]').check();
  await expect(page.locator('[data-service-choice="access-control"]')).not.toBeChecked();
  await expect(page.locator('[data-capability-badge]')).toBeHidden();
  await page.locator('[data-service-aggregate]').check();
  await expect(page.locator('[data-service-aggregate]')).toBeChecked();
  for (const value of ['access-control', 'cloud-solutions', 'it-infrastructure']) {
    await expect(page.locator(`[data-service-choice="${value}"]`)).not.toBeChecked();
  }
  await expect(page.locator('[data-unsure-choice="true"]')).not.toBeChecked();
  await page.locator('[data-unsure-choice="true"]').check();
  await expect(page.locator('[data-service-aggregate]')).not.toBeChecked();
  for (const value of ['access-control', 'cloud-solutions', 'it-infrastructure']) {
    await expect(page.locator(`[data-service-choice="${value}"]`)).not.toBeChecked();
  }
  await page.locator('[data-service-aggregate]').check();
  await expect(page.locator('[data-unsure-choice="true"]')).not.toBeChecked();
  await page.locator('[data-service-choice="cloud-solutions"]').check();
  await expect(page.locator('[data-service-aggregate]')).not.toBeChecked();
  await expect(page.locator('[data-unsure-choice="true"]')).not.toBeChecked();

  await page.locator('#enquiry-location').fill('10 High Street, Manchester');
  await page.locator('#enquiry-message').fill('Looking at Microsoft 365 consolidation.');
  await page.locator('[data-step-next]').click();
  await expect(page.locator('#step-2-heading')).toContainText('How can we reach you?');
  await expect(page.locator('[data-summary-text]')).toContainText('Cloud Solutions');
  await expect(page.locator('[data-summary-text]')).toContainText('Consultation');

  await expect(page.locator('#enquiry-location')).toBeHidden();
  await expect(page.locator('#enquiry-phone')).toBeVisible();
  await expect(page.locator('input[name="preferredContact"][value="either"]')).toBeChecked();
  await page.locator('#enquiry-first-name').focus();
  await page.locator('#enquiry-first-name').blur();
  await expect(page.locator('[data-field-error="firstName"]')).toContainText('Please enter your first name.');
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

  await page.locator('#enquiry-first-name').fill('Test');
  await page.locator('#enquiry-last-name').fill('Visitor');
  await page.locator('#enquiry-email').fill('visitor@example.invalid');
  await page.locator('#enquiry-email').blur();
  await expect(page.locator('[data-field-error="firstName"]')).toBeHidden();
  await expect(page.locator('[data-field-error="email"]')).toBeHidden();

  await page.locator('[data-step-back]').click();
  await expect(projectType).toHaveValue('consultation');
  await projectType.selectOption('');
  await expect(page.locator('#enquiry-location')).toHaveValue('10 High Street, Manchester');
  await expect(page.locator('#enquiry-message')).toHaveValue('Looking at Microsoft 365 consolidation.');
  await page.locator('[data-step-next]').click();
  await expect(page.locator('#enquiry-first-name')).toHaveValue('Test');
  await expect(page.locator('[data-summary-text]')).toHaveText('Cloud Solutions');
  await expect(page.locator('#enquiry-last-name')).toHaveValue('Visitor');
  await expect(page.locator('#submission-blocker-note')).toContainText('temporarily paused pending final privacy approval');
  await expect(page.locator('#submission-blocker-note a[href^="tel:"]')).toHaveAttribute('href', 'tel:01213141218');
  await expect(page.locator('[data-submit-button]')).toBeDisabled();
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
