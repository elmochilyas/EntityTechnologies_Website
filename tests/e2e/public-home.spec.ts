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
  await expect(page.locator('#services')).toBeVisible();
  const cloudCardImage = page.locator('#services img[src="/images/home/photo-cloud-migration.webp"]');
  await expect(cloudCardImage).toBeVisible();
  await cloudCardImage.scrollIntoViewIfNeeded();
  await expect.poll(() => cloudCardImage.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  await expect(page.locator('#about')).toBeVisible();
  await expect(page.locator('#solutions')).toBeVisible();
  await expect(page.locator('#why-entity')).toBeVisible();
  await expect(page.locator('#approach')).toBeVisible();
  await expect(page.locator('.editorial-cta')).toBeVisible();
  const closingImage = page.locator('.editorial-cta__media img');
  await expect(closingImage).toHaveAttribute('src', '/images/home/photo-entry-cta-1024.webp');
  if (await closingImage.isVisible()) {
    await closingImage.scrollIntoViewIfNeeded();
    await expect.poll(() => closingImage.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  } else {
    await expect(closingImage).toBeHidden();
  }
  await expect(page.locator('#featured-solutions')).toHaveCount(0);
  const sectionOrder = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('main > section')).map((el) => el.id || el.className.split(' ')[0]),
  );
  expect(sectionOrder).toEqual(['home', 'services', 'about', 'solutions', 'why-entity', 'approach', 'editorial-cta']);
  await expect(page.getByRole('link', { name: 'Explore access control' }).first()).toHaveAttribute('href', '/access-control');
  await expect(page.getByRole('link', { name: 'Explore cloud solutions' })).toHaveAttribute('href', '/cloud-solutions');
  await expect(page.getByRole('link', { name: 'Explore IT infrastructure' })).toHaveAttribute('href', '/it-infrastructure');
  await expect(page.getByText('Every project is scoped and quoted around your premises and requirements.')).toBeVisible();
  await expect(page.getByText('No approved')).toHaveCount(0);
  await expect(page.getByText('owner approval')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(pageErrors).toHaveLength(0);
  await page.screenshot({ path: testInfo.outputPath('home.png'), fullPage: true });
});

test('access control renders the redesigned hero, benefits strip and interactive states without horizontal overflow', async ({ page }, testInfo) => {
  const pageErrors: Error[] = [];
  page.on('pageerror', (error) => pageErrors.push(error));
  await page.goto('/access-control');
  await expect(page).toHaveTitle(/Access Control/);
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Access Control & CCTV');
  await expect(page.locator('[data-access-hero] .eyebrow')).toContainText('COMMERCIAL SECURITY SOLUTIONS');
  const heading = page.locator('main h1');
  await expect(heading).toContainText('Control who enters.');
  await expect(heading).toContainText('See what matters.');
  await expect(page.locator('[data-access-hero] .description')).toContainText(
    'Secure your premises with professionally installed Paxton access control and CCTV systems, tailored to your business.',
  );
  await expect(page.getByRole('link', { name: 'Request a quotation' })).toHaveAttribute('href', '/contact?service=access-control');
  await expect(page.getByRole('link', { name: 'Explore our solutions' })).toHaveAttribute('href', '#solutions');

  // Verify real Paxton photograph loaded cleanly and legacy hotspot overlay was removed.
  const heroImg = page.locator('[data-access-hero] .hero-media img');
  await expect(heroImg).toBeVisible();
  expect(await heroImg.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('[data-hotspot-id]')).toHaveCount(0);
  await expect(page.locator('#hero-hotspot-readout')).toHaveCount(0);

  const benefits = page.locator('.access-benefits');
  for (const label of ['Secure entry', 'CCTV coverage', 'Access rights', 'Easy management']) {
    await expect(benefits).toContainText(label);
  }

  // Verify responsive divider and mobile secondary CTA styling.
  const viewportWidth = page.viewportSize()?.width ?? 1440;
  const benefitBorders = await benefits.locator('.benefit-item').evaluateAll((items) =>
    items.map((el) => getComputedStyle(el).borderLeftWidth),
  );
  if (viewportWidth >= 1024) {
    expect(benefitBorders[0]).toBe('0px');
    expect(benefitBorders.slice(1)).toEqual(['1px', '1px', '1px']);
  } else {
    expect(benefitBorders).toEqual(['0px', '0px', '0px', '0px']);
  }
  if (viewportWidth < 640) {
    const secondaryStyle = await page.getByRole('link', { name: 'Explore our solutions' }).evaluate((el) => {
      const s = getComputedStyle(el);
      return { bg: s.backgroundColor, borderColor: s.borderTopColor, borderWidth: s.borderTopWidth };
    });
    expect(secondaryStyle.bg).toBe('rgba(0, 0, 0, 0)');
    expect(secondaryStyle.borderColor === 'rgba(0, 0, 0, 0)' || secondaryStyle.borderWidth === '0px').toBe(true);
  }

  await expect(page.locator('#solutions')).toHaveCount(1);
  await expect(page.locator('.equipment-credit')).toContainText('Artechvideo');
  await expect(page.locator('.equipment-credit a[href="https://creativecommons.org/licenses/by-sa/4.0/"]')).toBeVisible();
  await expect(page.locator('#solutions')).toBeVisible();
  await expect(page.locator('#solutions .eyebrow')).toContainText('OUR SECURITY SOLUTIONS');
  await expect(page.locator('#solutions h2')).toContainText('Protect your premises from every angle.');
  await expect(page.locator('#solutions h3').nth(0)).toContainText('Access Control');
  await expect(page.locator('#solutions h3').nth(1)).toContainText('CCTV Installation');
  const solutionImgs = page.locator('#solutions .solution-feature__media img');
  await expect(solutionImgs).toHaveCount(2);
  for (let i = 0; i < 2; i += 1) {
    await solutionImgs.nth(i).scrollIntoViewIfNeeded();
    await expect.poll(async () => solutionImgs.nth(i).evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  if (viewportWidth >= 640) {
    const [firstBox, secondBox] = await solutionImgs.evaluateAll((imgs) =>
      imgs.map((el) => {
        const r = el.getBoundingClientRect();
        return { width: Math.round(r.width), height: Math.round(r.height) };
      }),
    );
    expect(firstBox).toEqual(secondBox);
  }
  await expect(page.getByRole('link', { name: 'Explore access control' })).toHaveAttribute('href', '#access-control-equipment');
  await expect(page.getByRole('link', { name: 'Explore CCTV' })).toHaveAttribute('href', '#cctv-installation');

  await expect(page.locator('#access-control-equipment')).toBeVisible();
  await expect(page.locator('#cctv-installation')).toBeVisible();
  await expect(page.locator('[data-explorer-tab]')).toHaveCount(0);
  const equipmentCards = page.locator('[data-equipment-card]');
  await expect(equipmentCards).toHaveCount(6);
  const expectedEquipment = [
    'door-entry-systems',
    'magnetic-locks',
    'access-cards-and-fobs',
    'readers-and-controllers',
    'wireless-door-handles',
    'entry-panels-and-monitors',
  ] as const;
  for (const id of expectedEquipment) {
    const card = page.locator(`[data-equipment-card="${id}"]`);
    await expect(card).toBeVisible();
    await expect(card.locator('a')).toHaveAttribute('href', `/contact?service=access-control&capability=${id}`);
    const cardImg = card.locator('img');
    await cardImg.scrollIntoViewIfNeeded();
    await expect.poll(async () => cardImg.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }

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

  const faqs = page.locator('.faq-section details');
  await expect(faqs).toHaveCount(7);
  await faqs.first().locator('summary').click();
  await expect(faqs.first()).toHaveAttribute('open', '');
  await expect(faqs.first().locator('p')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(pageErrors).toHaveLength(0);
  await page.screenshot({ path: testInfo.outputPath('access-control.png'), fullPage: !testInfo.project.name.startsWith('mobile') });
});

test('access-control keeps the hero and benefits strip usable with enlarged text', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/access-control');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Request a quotation' })).toBeVisible();
  await expect(page.locator('[data-access-hero] .hero-media img')).toBeVisible();
  await expect(page.locator('.access-benefits')).toContainText('Secure entry');
  await expect(page.locator('#solutions')).toBeVisible();
  await expect(page.locator('#solutions h2')).toContainText('Protect your premises from every angle.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('access-control equipment card navigates to contact with category preselected', async ({ page }) => {
  await page.goto('/access-control');
  const card = page.locator('[data-equipment-card="magnetic-locks"]');
  await card.scrollIntoViewIfNeeded();
  await card.click();
  await expect(page).toHaveURL(/\/contact\?service=access-control&capability=magnetic-locks$/);
  await expect(page.locator('[data-service-choice="access-control"]')).toBeChecked();
  await expect(page.locator('[data-capability-badge]')).toContainText('Magnetic locks');
});

test('access-control project choice follows the visitor into the enquiry form', async ({ page }) => {
  await page.goto('/access-control');
  await page.locator('[data-project-choice="upgrade"]').check();
  await page.locator('.selector-cta').click();
  await expect(page.locator('[data-service-choice="access-control"]')).toBeChecked();
  const projectType = page.locator('select[name="type"]');
  await expect(projectType).toHaveValue('upgrade');
  await projectType.selectOption('consultation');
  await expect(projectType).toHaveValue('consultation');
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

test('home hero wrapped words start directly on their target line without jumping mid-word', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Tests narrow mobile line-wrap behaviour in WebKit.');
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const hero = page.locator('[data-home-hero]');
  await expect(hero).toHaveAttribute('data-js-ready', 'true');

  const actionsBefore = await page.locator('.hero-actions').boundingBox();
  const samplesPromise = page.evaluate(() => new Promise<{
    beforeTop: number;
    wordSamples: Array<{ text: string; top: number; left: number; ghost: string }>;
  }>((resolve, reject) => {
    const heroEl = document.querySelector<HTMLElement>('[data-home-hero]');
    const typedEl = document.querySelector<HTMLElement>('[data-typed-text]');
    const beforeEl = document.querySelector<HTMLElement>('[data-typed-before]');
    const wordEl = document.querySelector<HTMLElement>('[data-typed-word]');
    if (!heroEl || !typedEl || !beforeEl || !wordEl) {
      reject(new Error('Missing typed hero nodes'));
      return;
    }

    const target = 'modernise your cloud.';
    const wordSamples: Array<{ text: string; top: number; left: number; ghost: string }> = [];
    let beforeTop = 0;
    let done = false;

    const record = () => {
      if (done || heroEl.dataset.activeIndex !== '1') return;
      const text = typedEl.textContent ?? '';
      if (text.startsWith('modernise your ') && text.length > 'modernise your '.length && target.startsWith(text)) {
        if (!beforeTop) {
          beforeTop = beforeEl.getBoundingClientRect().top;
        }
        const rect = wordEl.getBoundingClientRect();
        wordSamples.push({ text, top: rect.top, left: rect.left, ghost: wordEl.dataset.ghost ?? '' });
        if (text === target) {
          done = true;
          observer.disconnect();
          window.clearTimeout(timer);
          resolve({ beforeTop, wordSamples });
        }
      }
    };

    const observer = new MutationObserver(record);
    observer.observe(typedEl, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-ghost'],
    });
    const timer = window.setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Timed out waiting for wrapped word samples (collected ${wordSamples.length})`));
    }, 9000);
  }));

  const { beforeTop, wordSamples } = await samplesPromise;
  const actionsAfter = await page.locator('.hero-actions').boundingBox();

  expect(wordSamples.length, 'captured every character of cloud.').toBe(6);
  expect(wordSamples[0]!.text).toBe('modernise your c');
  expect(wordSamples[0]!.ghost).toBe('loud.');
  expect(wordSamples[0]!.top, 'first character starts on the wrapped line below modernise your').toBeGreaterThan(beforeTop + 10);

  const tops = wordSamples.map((sample) => sample.top);
  expect(Math.max(...tops) - Math.min(...tops), 'word never jumps lines mid-typing').toBeLessThanOrEqual(1);
  expect(actionsBefore && actionsAfter).toBeTruthy();
  expect(Math.abs(actionsAfter!.y - actionsBefore!.y), 'CTA row stays stationary').toBeLessThanOrEqual(1);
});

test('home hero respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-home-hero]')).toHaveAttribute('data-js-ready', 'false');
  await expect(page.locator('[data-typed-caret]')).toBeHidden();
  await expect(page.locator('[data-typed-text]')).toHaveText('protect every entrance.');
});

test('home tailored solutions updates CTA without layout shift and prefills contact', async ({ page }) => {
  await page.goto('/');
  const cta = page.locator('[data-home-project-cta]');
  await expect(cta).toHaveAttribute('href', '/contact');
  const section = page.locator('#solutions');
  await section.scrollIntoViewIfNeeded();
  const initialBox = await cta.boundingBox();
  const initialSectionBox = await section.boundingBox();

  for (const value of ['new-installation', 'upgrade', 'consultation'] as const) {
    await page.locator(`[data-home-project-choice="${value}"]`).check({ force: true });
    await expect(cta).toHaveAttribute('href', `/contact?type=${value}`);
    const box = await cta.boundingBox();
    const secBox = await section.boundingBox();
    expect(Math.abs(box!.y - initialBox!.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(secBox!.height - initialSectionBox!.height)).toBeLessThanOrEqual(1);
  }

  await cta.click();
  await expect(page).toHaveURL(/\/contact\?type=consultation$/);
  await expect(page.locator('select[name="type"]')).toHaveValue('consultation');
});
