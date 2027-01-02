import { expect, test, type Page } from '@playwright/test';

interface ComponentSpec {
  name: string;
  route: string;
  section: string;
  triggers: string;
  visual?: string;
  controls?: string;
  cta?: string;
  readout?: string;
  isRadio?: boolean;
  includeInitialClosed?: boolean;
}

const TOLERANCE = 1;

const INTERACTIVE_COMPONENTS: ComponentSpec[] = [
  {
    name: 'AccessEntryDemo',
    route: '/access-control',
    section: '[data-entry-demo]',
    triggers: '[data-entry-demo] [data-demo-step]',
    visual: '[data-entry-demo] .entry-stage__canvas',
    controls: '[data-entry-demo] .entry-steps',
    readout: '[data-entry-demo] .entry-stage__bar',
  },
  {
    name: 'AccessProjectSelector',
    route: '/access-control',
    section: '[data-access-selector]',
    triggers: '[data-access-selector] input[type="radio"]',
    controls: '[data-access-selector] fieldset',
    cta: '[data-access-selector] a.button',
    isRadio: true,
  },
  {
    name: 'CloudCapabilities',
    route: '/cloud-solutions',
    section: '[data-cloud-capabilities]',
    triggers: '[data-cloud-capabilities] [data-capability-tab]',
    visual: '[data-cloud-capabilities] .capability-panels',
    controls: '[data-cloud-capabilities] .capability-tabs',
    cta: '[data-cloud-capabilities] .capability-panel a.button',
  },
  {
    name: 'CloudEcosystem',
    route: '/cloud-solutions',
    section: '[data-cloud-ecosystem]',
    triggers: '[data-cloud-ecosystem] [data-eco-trigger][data-eco-title]',
    visual: '[data-cloud-ecosystem] .ecosystem-canvas',
    controls: '[data-cloud-ecosystem] .eco-controls',
    readout: '[data-cloud-ecosystem] .eco-readout',
  },
  {
    name: 'CloudProjectSelector',
    route: '/cloud-solutions',
    section: '[data-cloud-selector]',
    triggers: '[data-cloud-selector] input[type="radio"]',
    controls: '[data-cloud-selector] fieldset',
    cta: '[data-cloud-selector] a.button',
    isRadio: true,
  },
  {
    name: 'InfrastructureFloorplan',
    route: '/it-infrastructure',
    section: '[data-connected-building]',
    triggers: '[data-connected-building] [data-layer-trigger]',
    visual: '[data-connected-building] .building-stage-stack',
    controls: '[data-connected-building] .layer-controls',
    readout: '[data-connected-building] .layer-explanation',
    cta: '[data-connected-building] .layer-cta',
  },
  {
    name: 'InfrastructureProjectSelector',
    route: '/it-infrastructure',
    section: '[data-infra-selector]',
    triggers: '[data-infra-selector] input[type="radio"]',
    controls: '[data-infra-selector] fieldset',
    cta: '[data-infra-selector] a.button',
    isRadio: true,
  },
];

function maxDelta(values: Array<number | null>): number {
  const nums = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  if (nums.length < 2) return 0;
  return Math.max(...nums) - Math.min(...nums);
}

async function waitStable(page: Page, ms = 240) {
  await page.waitForTimeout(ms);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}

async function scrollToSection(page: Page, selector: string) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    window.scrollTo({
      top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 80),
      behavior: 'instant',
    });
  }, selector);
  await waitStable(page, 140);
}

async function measureComponent(page: Page, spec: ComponentSpec) {
  return page.evaluate((s) => {
    const getRect = (sel?: string) => {
      if (!sel) return null;
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, left: r.left, width: r.width, height: r.height };
    };
    const getActiveCta = (sel?: string) => {
      if (!sel) return null;
      const active = Array.from(document.querySelectorAll(sel)).find((el) => {
        if (el.closest('[inert], [hidden], [aria-hidden="true"]')) return false;
        const st = getComputedStyle(el);
        return st.visibility !== 'hidden' && st.display !== 'none' && el.getBoundingClientRect().height > 0;
      });
      if (!active) return null;
      const r = active.getBoundingClientRect();
      return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, width: r.width, height: r.height };
    };
    const sectionEl = document.querySelector(s.section);
    let nextEl = sectionEl?.nextElementSibling ?? null;
    while (nextEl && nextEl.tagName !== 'SECTION' && nextEl.tagName !== 'FOOTER') {
      nextEl = nextEl.nextElementSibling;
    }
    const nextRect = nextEl ? nextEl.getBoundingClientRect() : null;
    const sec = getRect(s.section);
    const visual = getRect(s.visual);
    const controls = getRect(s.controls);
    const readout = getRect(s.readout);
    const cta = getActiveCta(s.cta);
    return {
      sectionHeight: sec?.height ?? null,
      visualTop: visual?.top ?? null,
      visualHeight: visual?.height ?? null,
      controlsTop: controls?.top ?? null,
      controlsHeight: controls?.height ?? null,
      readoutHeight: readout?.height ?? null,
      ctaTop: cta?.top ?? null,
      ctaBottom: cta?.bottom ?? null,
      ctaHeight: cta?.height ?? null,
      nextSectionTop: nextRect ? nextRect.top + window.scrollY : null,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  }, spec);
}

async function assertComponentStable(page: Page, spec: ComponentSpec, labelSuffix = '') {
  const ctx = `${spec.name}${labelSuffix ? ` [${labelSuffix}]` : ''}`;
  await scrollToSection(page, spec.section);
  const triggers = page.locator(spec.triggers);
  const count = await triggers.count();
  if (count === 0) return;

  const samples: Array<Awaited<ReturnType<typeof measureComponent>> & { scrollDelta: number }> = [];
  if (spec.includeInitialClosed) {
    samples.push({ ...(await measureComponent(page, spec)), scrollDelta: 0 });
  }

  for (let i = 0; i < count; i += 1) {
    const trig = triggers.nth(i);
    await trig.evaluate((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < 80 || r.bottom > window.innerHeight - 80) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    });
    const beforeScrollY = await page.evaluate(() => window.scrollY);
    if (spec.isRadio) await trig.check({ force: true });
    else await trig.click();
    await waitStable(page, 260);
    const measured = await measureComponent(page, spec);
    const afterScrollY = await page.evaluate(() => window.scrollY);
    samples.push({ ...measured, scrollDelta: afterScrollY - beforeScrollY });
  }

  for (const key of [
    'sectionHeight',
    'visualTop',
    'visualHeight',
    'controlsTop',
    'controlsHeight',
    'readoutHeight',
    'ctaTop',
    'ctaBottom',
    'ctaHeight',
    'nextSectionTop',
  ] as const) {
    expect(maxDelta(samples.map((s) => s[key])), `${ctx}: ${key}`).toBeLessThanOrEqual(TOLERANCE);
  }
  for (const s of samples) {
    expect(Math.abs(s.scrollDelta), `${ctx}: unexpected scroll jump`).toBeLessThanOrEqual(TOLERANCE);
    expect(s.overflow, `${ctx}: horizontal overflow`).toBeLessThanOrEqual(0);
  }
}

test('interactive components remain layout-stable across every state', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  const byRoute = new Map<string, ComponentSpec[]>();
  for (const spec of INTERACTIVE_COMPONENTS) {
    const list = byRoute.get(spec.route) ?? [];
    list.push(spec);
    byRoute.set(spec.route, list);
  }

  for (const [route, specs] of byRoute.entries()) {
    await page.goto(route, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    for (const spec of specs) {
      await assertComponentStable(page, spec, testInfo.project.name);
    }
  }
});

test('Cloud Capabilities CTA top, bottom and height stay stationary at 1024x768 and 320x568', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Explicitly tests critical narrow and laptop breakpoints once.');
  const spec = INTERACTIVE_COMPONENTS.find((s) => s.name === 'CloudCapabilities')!;
  for (const viewport of [
    { width: 1024, height: 768 },
    { width: 320, height: 568 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/cloud-solutions', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await assertComponentStable(page, spec, `${viewport.width}x${viewport.height}`);
  }
});

test('rapid switching, keyboard navigation, inert states and reduced motion remain stable', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Interaction-mode checks run once on desktop.');
  await page.emulateMedia({ reducedMotion: 'reduce' });

  // CloudCapabilities: reduced motion + rapid switching + keyboard + inert
  await page.goto('/cloud-solutions', { waitUntil: 'networkidle' });
  await scrollToSection(page, '[data-cloud-capabilities]');
  const transitionDur = await page
    .locator('[data-cloud-capabilities] .stable-stack__item')
    .first()
    .evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(parseFloat(transitionDur)).toBeLessThanOrEqual(0.001);

  const cloudTabs = page.locator('[data-cloud-capabilities] [data-capability-tab]');
  const initialMeasure = await measureComponent(page, INTERACTIVE_COMPONENTS.find((s) => s.name === 'CloudCapabilities')!);
  for (let round = 0; round < 2; round += 1) {
    for (let i = 0; i < 5; i += 1) {
      await cloudTabs.nth(i).click();
      await page.waitForTimeout(30);
    }
  }
  await waitStable(page, 200);
  const afterRapid = await measureComponent(page, INTERACTIVE_COMPONENTS.find((s) => s.name === 'CloudCapabilities')!);
  expect(Math.abs((afterRapid.sectionHeight ?? 0) - (initialMeasure.sectionHeight ?? 0))).toBeLessThanOrEqual(TOLERANCE);
  expect(Math.abs((afterRapid.ctaTop ?? 0) - (initialMeasure.ctaTop ?? 0))).toBeLessThanOrEqual(TOLERANCE);
  expect(Math.abs((afterRapid.ctaBottom ?? 0) - (initialMeasure.ctaBottom ?? 0))).toBeLessThanOrEqual(TOLERANCE);

  await cloudTabs.first().focus();
  await page.keyboard.press('ArrowDown');
  await waitStable(page, 180);
  await expect(cloudTabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  const firstInert = await page
    .locator('[data-cloud-capabilities] [data-capability-panel]')
    .first()
    .evaluate((el) => (el as HTMLElement).inert && el.getAttribute('aria-hidden') === 'true');
  expect(firstInert).toBe(true);

  // InfrastructureFloorplan keyboard
  await page.goto('/it-infrastructure', { waitUntil: 'networkidle' });
  await scrollToSection(page, '[data-connected-building]');
  const fpBtns = page.locator('[data-connected-building] [data-layer-trigger]');
  await fpBtns.first().focus();
  await page.keyboard.press('ArrowRight');
  await waitStable(page, 180);
  await expect(fpBtns.nth(1)).toHaveAttribute('aria-pressed', 'true');
});

test('inactive capability and connected-building images remain deferred until activation', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Network loading check runs once on desktop.');
  const checks = [
    {
      route: '/cloud-solutions',
      section: '[data-cloud-capabilities]',
      deferredPattern: /\/images\/cloud-solutions\/(cloud-migration|business-email|sharepoint|identity-management)/,
    },
    {
      route: '/it-infrastructure',
      section: '[data-connected-building]',
      deferredPattern: /\/images\/it-infrastructure\/connected-building-(wifi|structured-cabling|cctv)/,
    },
  ];
  for (const c of checks) {
    const requests: string[] = [];
    const listener = (req: import('@playwright/test').Request) => {
      if (req.resourceType() === 'image') requests.push(req.url());
    };
    page.on('request', listener);
    await page.goto(c.route, { waitUntil: 'networkidle' });
    await scrollToSection(page, c.section);
    await waitStable(page, 300);
    page.off('request', listener);
    expect(requests.filter((u) => c.deferredPattern.test(u)), c.route).toEqual([]);
  }
});

test('contact single-screen desktop layout fits both steps without document scroll', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once against explicit desktop viewports.');
  test.setTimeout(90_000);

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1366, height: 768 },
    { width: 1024, height: 768 },
    { width: 961, height: 768 },
  ]) {
    const label = `${viewport.width}x${viewport.height}`;
    await page.setViewportSize(viewport);
    await page.goto('/contact', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    const measure = () =>
      page.evaluate(() => {
        const q = (sel: string) => {
          const el = document.querySelector<HTMLElement>(sel);
          if (!el) return null;
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return {
            top: rect.top,
            bottom: rect.bottom,
            left: rect.left,
            right: rect.right,
            width: rect.width,
            height: rect.height,
            display: style.display,
            visibility: style.visibility,
            opacity: Number(style.opacity),
          };
        };
        return {
          innerHeight: window.innerHeight,
          scrollHeight: document.documentElement.scrollHeight,
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          header: q('header'),
          heading: q('#contact-page-heading'),
          shell: q('.contact-shell'),
          formSurface: q('.contact-form-surface'),
          why: q('.contact-why'),
          whyHeading: q('#contact-why-heading'),
          lastBenefit: q('.why-item:last-child'),
          phonePanel: q('.why-contact'),
          phone: q('.why-contact__phone'),
          email: q('.why-contact__email'),
          type: q('#enquiry-type'),
          location: q('#enquiry-location'),
          message: q('#enquiry-message'),
          step1Heading: q('#step-1-heading'),
          nextBtn: q('[data-step-next]'),
          step2Heading: q('#step-2-heading'),
          submitBtn: q('[data-submit-button]'),
          blocker: q('#submission-blocker-note'),
          footerSlim: q('.footer-slim'),
          footerFull: q('.footer-full'),
        };
      });

    const step1 = await measure();
    expect(step1.scrollHeight, `${label}: step 1 document height`).toBeLessThanOrEqual(step1.innerHeight + 1);
    expect(step1.scrollWidth, `${label}: step 1 horizontal overflow`).toBeLessThanOrEqual(step1.clientWidth);
    expect(step1.header?.top ?? -1, `${label}: header`).toBeGreaterThanOrEqual(0);
    expect(step1.footerSlim?.display, `${label}: slim footer display`).not.toBe('none');
    expect(step1.footerSlim?.bottom ?? Infinity, `${label}: slim footer visible`).toBeLessThanOrEqual(step1.innerHeight + 1);
    expect(step1.footerFull?.display, `${label}: full footer hidden`).toBe('none');
    for (const key of ['heading', 'whyHeading', 'phone', 'email', 'nextBtn'] as const) {
      const item = step1[key];
      expect(item, `${label}: ${key} exists`).not.toBeNull();
      expect(item!.top, `${label}: ${key} top`).toBeGreaterThanOrEqual(0);
      expect(item!.bottom, `${label}: ${key} bottom`).toBeLessThanOrEqual(step1.innerHeight + 1);
      expect(item!.visibility, `${label}: ${key} visible`).toBe('visible');
    }
    expect(step1.nextBtn!.bottom, `${label}: step 1 CTA inside panel`).toBeLessThanOrEqual(step1.shell!.bottom + 1);
    expect(
      step1.phonePanel!.top - step1.lastBenefit!.bottom,
      `${label}: space between benefits and phone`,
    ).toBeLessThanOrEqual(100);
    expect(step1.type!.top).toBeCloseTo(step1.location!.top, 0);
    expect(step1.type!.height).toBeCloseTo(step1.location!.height, 0);
    expect(step1.message!.left).toBeCloseTo(step1.type!.left, 0);
    expect(step1.message!.right).toBeCloseTo(step1.location!.right, 0);
    expect(step1.message!.top).toBeGreaterThan(step1.location!.bottom);
    expect(step1.message!.height, `${label}: description stays compact`).toBeLessThanOrEqual(120);
    const iconTops = await page.locator('.service-option__icon').evaluateAll(icons =>
      icons.map(icon => icon.getBoundingClientRect().top),
    );
    expect(Math.max(...iconTops) - Math.min(...iconTops)).toBeLessThanOrEqual(TOLERANCE);
    expect(step1.shell!.bottom, `${label}: panel above footer`).toBeLessThanOrEqual(step1.footerSlim!.top + 1);

    await page.locator('[data-service-choice="cloud-solutions"]').check();
    await page.locator('[data-step-next]').click();
    await waitStable(page, 260);

    const step2 = await measure();
    expect(step2.scrollHeight, `${label}: step 2 document height`).toBeLessThanOrEqual(step2.innerHeight + 1);
    expect(step2.scrollWidth, `${label}: step 2 horizontal overflow`).toBeLessThanOrEqual(step2.clientWidth);
    expect(step2.footerSlim?.bottom ?? Infinity, `${label}: step 2 slim footer visible`).toBeLessThanOrEqual(step2.innerHeight + 1);
    for (const key of ['step2Heading', 'submitBtn', 'blocker', 'phone'] as const) {
      const item = step2[key];
      expect(item, `${label}: ${key} exists`).not.toBeNull();
      expect(item!.top, `${label}: ${key} top`).toBeGreaterThanOrEqual(0);
      expect(item!.bottom, `${label}: ${key} bottom`).toBeLessThanOrEqual(step2.innerHeight + 1);
      expect(item!.visibility, `${label}: ${key} visible`).toBe('visible');
    }
    expect(step2.submitBtn!.bottom, `${label}: step 2 CTA inside panel`).toBeLessThanOrEqual(step2.shell!.bottom + 1);
    expect(Math.abs(step2.submitBtn!.bottom - step1.nextBtn!.bottom)).toBeLessThanOrEqual(TOLERANCE);
    expect(Math.abs((step2.shell?.top ?? 0) - (step1.shell?.top ?? 0)), `${label}: shell top stable`).toBeLessThanOrEqual(TOLERANCE);
    expect(Math.abs((step2.shell?.height ?? 0) - (step1.shell?.height ?? 0)), `${label}: shell height stable`).toBeLessThanOrEqual(TOLERANCE);
    await page.screenshot({ path: testInfo.outputPath(`contact-${label}-step2.png`) });

    // Verify /contact?sector=education also fits completely on a single desktop screen.
    await page.goto('/contact?sector=education', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const eduStep1 = await measure();
    expect(eduStep1.scrollHeight, `${label}: edu step 1 document height`).toBeLessThanOrEqual(eduStep1.innerHeight + 1);
    expect(eduStep1.scrollWidth, `${label}: edu step 1 horizontal overflow`).toBeLessThanOrEqual(eduStep1.clientWidth);
    expect(eduStep1.nextBtn!.bottom, `${label}: edu step 1 CTA inside panel`).toBeLessThanOrEqual(eduStep1.shell!.bottom + 1);
    expect(eduStep1.shell!.bottom, `${label}: edu panel above footer`).toBeLessThanOrEqual(eduStep1.footerSlim!.top + 1);
  }
});

test('contact mobile stacks form above why panel and keeps the full footer', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once against explicit mobile viewports.');
  test.setTimeout(60_000);

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 320, height: 568 },
  ]) {
    const label = `${viewport.width}x${viewport.height}`;
    await page.setViewportSize(viewport);
    await page.goto('/contact', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    const mobile = await page.evaluate(() => {
      const rect = (sel: string) => {
        const el = document.querySelector<HTMLElement>(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return {
          top: r.top + window.scrollY,
          bottom: r.bottom + window.scrollY,
          width: r.width,
          height: r.height,
          display: style.display,
          fontSize: style.fontSize,
        };
      };
      const input = document.querySelector<HTMLInputElement>('#enquiry-location');
      const tile = document.querySelector<HTMLElement>('.service-option');
      const nextBtn = document.querySelector<HTMLElement>('[data-step-next]');
      return {
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        form: rect('.contact-form-surface'),
        type: rect('#enquiry-type'),
        location: rect('#enquiry-location'),
        unsure: rect('[data-unsure-choice]'),
        services: rect('.service-grid'),
        why: rect('.contact-why'),
        footerFull: rect('.footer-full'),
        footerSlim: rect('.footer-slim'),
        tileHeight: tile?.getBoundingClientRect().height ?? 0,
        nextHeight: nextBtn?.getBoundingClientRect().height ?? 0,
        inputHeight: input?.getBoundingClientRect().height ?? 0,
        inputFontSize: input ? parseFloat(getComputedStyle(input).fontSize) : 0,
        footer: rect('footer'),
      };
    });

    expect(mobile.scrollWidth, `${label}: horizontal overflow`).toBeLessThanOrEqual(mobile.clientWidth);
    expect(mobile.form, `${label}: form`).not.toBeNull();
    expect(mobile.why, `${label}: why panel`).not.toBeNull();
    expect(mobile.footer, `${label}: full footer`).not.toBeNull();
    expect(mobile.footerFull?.display, `${label}: full footer visible`).not.toBe('none');
    expect(mobile.footerSlim?.display, `${label}: slim footer hidden`).toBe('none');
    expect(mobile.form!.top, `${label}: form above why panel`).toBeLessThan(mobile.why!.top);
    expect(mobile.form!.bottom, `${label}: form does not overlap why panel`).toBeLessThanOrEqual(mobile.why!.top + 1);
    expect(mobile.why!.bottom, `${label}: why panel above footer`).toBeLessThanOrEqual(mobile.footer!.top + 1);
    expect(mobile.tileHeight, `${label}: service tile target`).toBeGreaterThanOrEqual(44);
    expect(mobile.nextHeight, `${label}: primary CTA target`).toBeGreaterThanOrEqual(44);
    expect(mobile.inputHeight, `${label}: input target`).toBeGreaterThanOrEqual(44);
    expect(mobile.inputFontSize, `${label}: input font size`).toBeGreaterThanOrEqual(16);
    expect(mobile.type!.height).toBeGreaterThanOrEqual(44);
    expect(parseFloat(mobile.type!.fontSize)).toBeGreaterThanOrEqual(16);
    expect(mobile.type!.bottom).toBeLessThan(mobile.location!.top);
    expect(mobile.unsure!.height).toBeGreaterThanOrEqual(44);
    expect(mobile.unsure!.width).toBeGreaterThanOrEqual(100);

    await page.locator('[data-unsure-choice]').check();
    await page.locator('[data-step-next]').click();
    await expect(page.locator('#step-2-heading')).toBeFocused();
    await expect(page.locator('[data-step-panel="1"]')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('[data-step-panel="1"]')).toHaveJSProperty('inert', true);
    await expect(page.locator('[data-step-announcer]')).toContainText('Step 2 of 2');
    const formHeight = await page.locator('.contact-form-surface').evaluate(el => el.getBoundingClientRect().height);
    expect(Math.abs(formHeight - mobile.form!.height)).toBeLessThanOrEqual(TOLERANCE);
  }
});

test('interactive components remain stable under RTL direction and enlarged text', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile' && testInfo.project.name !== 'desktop', 'Covers desktop and mobile representative viewports.');
  test.setTimeout(90_000);
  const targets = [
    INTERACTIVE_COMPONENTS.find((s) => s.name === 'CloudCapabilities')!,
    INTERACTIVE_COMPONENTS.find((s) => s.name === 'CloudEcosystem')!,
    INTERACTIVE_COMPONENTS.find((s) => s.name === 'InfrastructureFloorplan')!,
  ];

  // RTL layout check
  for (const spec of targets) {
    await page.goto(spec.route, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      document.documentElement.dir = 'rtl';
      return document.fonts.ready;
    });
    await assertComponentStable(page, spec, `${testInfo.project.name} RTL`);
  }

  // Enlarged text check (150% text scale)
  for (const spec of targets) {
    await page.goto(spec.route, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      document.documentElement.dir = 'ltr';
      document.documentElement.style.fontSize = '150%';
      return document.fonts.ready;
    });
    await assertComponentStable(page, spec, `${testInfo.project.name} 150%`);
  }
});

test('mobile heroes keep their action visible and artwork near the first screen', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Checks the narrow mobile hero composition once.');

  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
    for (const [route, visual] of [
      ['/access-control', '.hero-media'],
      ['/cloud-solutions', '.cloud-hero__visual'],
      ['/it-infrastructure', '.infra-hero__visual'],
    ] as const) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const positions = await page.evaluate((selector) => {
        const action = document.querySelector<HTMLElement>('#service-hero-heading')?.parentElement?.querySelector<HTMLElement>('.button--primary');
        return {
          actionBottom: action?.getBoundingClientRect().bottom ?? Infinity,
          visualTop: document.querySelector(selector)?.getBoundingClientRect().top ?? Infinity,
          overflow: document.documentElement.scrollWidth > innerWidth,
        };
      }, visual);
      expect(positions.actionBottom, `${route} ${width}px primary action`).toBeLessThan(568);
      expect(positions.visualTop, `${route} ${width}px artwork`).toBeLessThan(540);
      expect(positions.overflow, `${route} ${width}px overflow`).toBe(false);
    }

    await page.goto('/contact', { waitUntil: 'networkidle' });
    await expect(page.locator('[data-step-panel="2"]')).toHaveCSS('visibility', 'hidden');
    await expect(page.locator('[data-step-panel="2"]')).toHaveCSS('opacity', '0');
  }
});

test('mobile header, hero, and services meet design-correction specs across all six mobile widths', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Checks all six mobile widths plus 560px screenshot width once.');

  for (const [width, height] of [
    [320, 568],
    [360, 800],
    [375, 812],
    [390, 844],
    [412, 915],
    [430, 932],
    [500, 844],
    [560, 900],
  ] as const) {
    const label = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    const metrics = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
      const countLines = (el: Element) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getClientRects().length;
      };
      const prefix = document.querySelector('.hero-title__prefix')!;
      const sizers = Array.from(document.querySelectorAll('.hero-title__sizer'));
      const eyebrow = document.querySelector('.hero-eyebrow')!;
      const descMobile = document.querySelector('.hero-description__mobile')!;
      const descDesktop = document.querySelector('.hero-description__desktop')!;
      const servicesHeading = document.querySelector('#services-heading')!;
      const header = box('header.site-header');
      const logo = box('header .brand img');
      const menuBtn = box('[data-menu-button]');
      const menuBtnStyle = style('[data-menu-button]');
      const hero = box('[data-home-hero]');
      const eyebrowBox = eyebrow.getBoundingClientRect();
      const heroTitle = box('.hero-title');
      const heroDesc = box('.hero-description');
      const heroActions = box('.hero-actions');
      const dock = box('.hero-dock');
      const dockItems = Array.from(document.querySelectorAll('.hero-dock__item')).map((el) => {
        const r = el.getBoundingClientRect();
        return { href: el.getAttribute('href'), left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height };
      });
      const servicesSection = box('#services');
      const primaryBtn = box('.hero-actions .button--primary');
      const secondaryBtn = box('.hero-actions .button--secondary');

      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        headerHeight: header.height,
        logoWidth: logo.width,
        menuWidth: menuBtn.width,
        menuHeight: menuBtn.height,
        menuBorderWidth: parseFloat(menuBtnStyle.borderTopWidth),
        eyebrowDisplay: getComputedStyle(eyebrow).display,
        eyebrowHeight: eyebrowBox.height,
        heroTop: hero.top,
        heroHeight: hero.height,
        servicesTop: servicesSection.top,
        heroTitleAlign: style('.hero-title').textAlign,
        heroTitleFontSize: parseFloat(style('.hero-title').fontSize),
        prefixLines: countLines(prefix),
        sizerLines: sizers.map(countLines),
        titleStageHeight: box('.hero-title__typed-stage').height,
        descText: descMobile.textContent?.trim() ?? '',
        descDesktopDisplay: getComputedStyle(descDesktop).display,
        descFontSize: parseFloat(style('.hero-description').fontSize),
        descFontWeight: parseInt(style('.hero-description').fontWeight, 10),
        descGap: heroDesc.top - heroTitle.bottom,
        actionGap: heroActions.top - heroDesc.bottom,
        actionBottom: heroActions.bottom,
        dockTop: dock.top,
        dockBottom: dock.bottom,
        dockItems,
        primaryTop: primaryBtn.top,
        primaryWidth: primaryBtn.width,
        primaryHeight: primaryBtn.height,
        secondaryTop: secondaryBtn.top,
        secondaryWidth: secondaryBtn.width,
        secondaryHeight: secondaryBtn.height,
        servicesHeadingText: servicesHeading.querySelector('.services-heading__mobile')?.textContent?.trim() ?? '',
        servicesHeadingDesktopDisplay: getComputedStyle(servicesHeading.querySelector('.services-heading__desktop')!).display,
      };
    });

    expect(metrics.overflow, `${label}: horizontal overflow`).toBeLessThanOrEqual(0);
    expect(metrics.headerHeight, `${label}: header height`).toBeGreaterThanOrEqual(58);
    expect(metrics.headerHeight, `${label}: header height`).toBeLessThanOrEqual(66);
    expect(metrics.logoWidth, `${label}: logo width`).toBeGreaterThanOrEqual(120);
    expect(metrics.logoWidth, `${label}: logo width`).toBeLessThanOrEqual(145);
    expect(metrics.menuWidth, `${label}: menu width`).toBeGreaterThanOrEqual(44);
    expect(metrics.menuHeight, `${label}: menu height`).toBeGreaterThanOrEqual(44);
    expect(metrics.menuBorderWidth, `${label}: menu borderless`).toBe(0);
    expect(metrics.eyebrowDisplay, `${label}: hero eyebrow visible`).toBe('flex');
    expect(metrics.eyebrowHeight, `${label}: eyebrow single-line pill`).toBeLessThanOrEqual(36);
    expect(metrics.heroHeight, `${label}: hero fills first viewport`).toBeGreaterThanOrEqual(height - metrics.headerHeight - 2);
    expect(metrics.servicesTop, `${label}: services starts below fold`).toBeGreaterThanOrEqual(height - 2);
    expect(metrics.heroTitleAlign, `${label}: hero title left-aligned`).toBe('left');
    expect(metrics.heroTitleFontSize, `${label}: hero h1 font size`).toBeGreaterThanOrEqual(30);
    expect(metrics.heroTitleFontSize, `${label}: hero h1 font size`).toBeLessThanOrEqual(50);
    expect(metrics.prefixLines, `${label}: prefix single line`).toBe(1);
    for (const lines of metrics.sizerLines) {
      expect(metrics.prefixLines + lines, `${label}: max 3 lines across states`).toBeLessThanOrEqual(3);
    }
    expect(metrics.descText.length, `${label}: concise hero subtitle`).toBeGreaterThan(0);
    expect(metrics.descDesktopDisplay, `${label}: desktop subtitle hidden`).toBe('none');
    expect(metrics.descFontSize, `${label}: subtitle font size`).toBeGreaterThanOrEqual(14);
    expect(metrics.descFontSize, `${label}: subtitle font size`).toBeLessThanOrEqual(17.5);
    expect(metrics.descFontWeight, `${label}: subtitle font weight`).toBeLessThanOrEqual(400);
    expect(metrics.descGap, `${label}: title-to-subtitle gap`).toBeGreaterThanOrEqual(10);
    expect(metrics.actionGap, `${label}: subtitle-to-actions gap`).toBeGreaterThanOrEqual(14);
    expect(metrics.actionBottom, `${label}: CTAs visible above dock`).toBeLessThanOrEqual(metrics.dockTop + 1);
    expect(metrics.dockBottom, `${label}: dock fits inside first viewport`).toBeLessThanOrEqual(height + 2);
    expect(metrics.dockItems.map((item) => item.href), `${label}: dock links`).toEqual([
      '/access-control',
      '/cloud-solutions',
      '/it-infrastructure',
    ]);
    for (const item of metrics.dockItems) {
      expect(item.height, `${label}: dock item tap target`).toBeGreaterThanOrEqual(44);
    }
    for (let i = 0; i < metrics.dockItems.length; i += 1) {
      for (let j = i + 1; j < metrics.dockItems.length; j += 1) {
        const a = metrics.dockItems[i]!;
        const b = metrics.dockItems[j]!;
        const overlaps = a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;
        expect(overlaps, `${label}: dock ${a.href} overlaps ${b.href}`).toBe(false);
      }
    }
    expect(metrics.primaryHeight, `${label}: primary button height`).toBeGreaterThanOrEqual(48);
    expect(metrics.secondaryHeight, `${label}: secondary button height`).toBeGreaterThanOrEqual(44);
    if (width <= 559) {
      expect(Math.abs(metrics.primaryWidth - metrics.secondaryWidth), `${label}: stacked CTAs match width`).toBeLessThanOrEqual(1);
    } else {
      expect(Math.abs(metrics.primaryTop - metrics.secondaryTop), `${label}: side-by-side CTAs share row`).toBeLessThanOrEqual(1);
    }
    if (width <= 430) {
      expect(metrics.servicesHeadingText, `${label}: concise services heading`).toBe('Technology for your workplace.');
      expect(metrics.servicesHeadingDesktopDisplay, `${label}: desktop services heading hidden`).toBe('none');
    }

    // Opening mobile drawer overlays cleanly without pushing the hero down.
    const menuButton = page.locator('[data-menu-button]');
    await menuButton.click();
    await expect(page.locator('[data-mobile-navigation]')).toBeVisible();
    const heroTopWhileOpen = await page.locator('[data-home-hero]').evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(heroTopWhileOpen - metrics.heroTop), `${label}: drawer does not shift hero`).toBeLessThanOrEqual(1);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-mobile-navigation]')).toBeHidden();
  }
});

test('mobile refactor: about order, hidden selector/CTA media and compact footer', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Runs once against explicit mobile viewports.');

  for (const [width, height] of [[390, 844], [320, 568]] as const) {
    const label = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await page.goto('/', { waitUntil: 'networkidle' });

    const about = await page.evaluate(() => {
      const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
      const heading = box('#about .editorial-split__heading');
      const visual = box('#about .editorial-split__visual');
      const body = box('#about .editorial-split__body');
      return {
        headingBottom: heading.bottom + window.scrollY,
        visualTop: visual.top + window.scrollY,
        visualBottom: visual.bottom + window.scrollY,
        bodyTop: body.top + window.scrollY,
        menuButtonVisible: (() => { const el = document.querySelector<HTMLElement>('[data-menu-button]'); return el ? getComputedStyle(el).display !== 'none' : false; })(),
      };
    });
    expect(about.visualTop, `${label}: about photo follows heading`).toBeGreaterThanOrEqual(about.headingBottom - 1);
    expect(about.bodyTop, `${label}: about copy follows photo`).toBeGreaterThanOrEqual(about.visualBottom - 1);
    expect(about.menuButtonVisible, `${label}: mobile menu button visible`).toBe(true);

    // Home project-selector photograph and final-CTA photograph reserve no space on mobile.
    await expect(page.locator('.offer-studio__media')).toBeHidden();
    await expect(page.locator('.editorial-cta__media')).toBeHidden();
    expect(await page.locator('.editorial-cta__media').evaluate((el) => el.getBoundingClientRect().height), `${label}: CTA media height`).toBe(0);

    // Mobile navigation opens, shows the active page, and closes on Escape.
    const menuButton = page.locator('[data-menu-button]');
    await menuButton.click();
    await expect(page.locator('[data-mobile-navigation]')).toBeVisible();
    await expect(page.locator('[data-mobile-navigation] a.active')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-mobile-navigation]')).toBeHidden();

    // Service-page selectors hide their desktop illustration on mobile.
    await page.goto('/cloud-solutions', { waitUntil: 'networkidle' });
    await expect(page.locator('.cloud-selector-media')).toBeHidden();
    await page.goto('/it-infrastructure', { waitUntil: 'networkidle' });
    await expect(page.locator('.infra-selector-media')).toBeHidden();
    await page.goto('/access-control', { waitUntil: 'networkidle' });
    await expect(page.locator('.selector-media')).toBeHidden();
    await expect(page.locator('.editorial-cta__media')).toBeHidden();
  }
});

test('home about split aligns photo and text block vertically on desktop and tablet', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once across explicit desktop and tablet viewports.');

  for (const [width, height] of [[1440, 1000], [1280, 900], [1024, 900], [900, 900], [861, 900]] as const) {
    const label = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await page.goto('/', { waitUntil: 'networkidle' });

    const about = await page.evaluate(() => {
      const box = (sel: string) => {
        const r = document.querySelector(sel)!.getBoundingClientRect();
        return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, left: r.left, right: r.right };
      };
      const heading = box('#about .editorial-split__heading');
      const visual = box('#about .editorial-split__visual');
      const body = box('#about .editorial-split__body');
      return {
        heading,
        visual,
        body,
        textCenter: (heading.top + body.bottom) / 2,
        visualCenter: (visual.top + visual.bottom) / 2,
        topGap: visual.top - heading.top,
        bottomGap: body.bottom - visual.bottom,
      };
    });

    expect(about.visual.left, `${label}: about photo sits in the right column`).toBeGreaterThanOrEqual(about.heading.right - 1);
    expect(Math.abs(about.visualCenter - about.textCenter), `${label}: about photo and text share vertical centre`).toBeLessThanOrEqual(1.5);
    expect(Math.abs(about.topGap - about.bottomGap), `${label}: about photo is vertically balanced against text`).toBeLessThanOrEqual(2);
  }
});

test('footer renders balanced responsive layouts without overflow or broken targets', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Runs once across explicit desktop, tablet and mobile viewports.');
  test.setTimeout(60_000);

  const viewports = [
    { width: 1440, height: 1000, capture: 'footer-desktop-1440.png' },
    { width: 1024, height: 900, capture: null },
    { width: 768, height: 900, capture: 'footer-tablet-768.png' },
    { width: 390, height: 844, capture: 'footer-mobile-390.png' },
    { width: 320, height: 568, capture: null },
  ] as const;

  const overlaps = (
    a: { left: number; right: number; top: number; bottom: number },
    b: { left: number; right: number; top: number; bottom: number },
  ) => a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;

  for (const viewport of viewports) {
    const label = `${viewport.width}x${viewport.height}`;
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    const footer = page.locator('footer.site-footer');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.locator('.footer-contact-col a[href="tel:01213141218"]')).toBeVisible();
    await expect(footer.locator('.footer-contact-col a[href="mailto:enquiry@entitytechnologiesltd.co.uk"]')).toBeVisible();
    await expect(footer.locator('.footer-contact-col')).toContainText('United Kingdom');
    await expect(footer.locator('.footer-legal a[href="/privacy-policy"]')).toBeVisible();

    const data = await page.evaluate(() => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      };
      const cols = Array.from(document.querySelectorAll('.footer-grid > div')).map(box);
      const logo = document.querySelector<HTMLImageElement>('.footer-brand img')!;
      const emailLink = document.querySelector<HTMLElement>('.footer-contact-item--email')!;
      const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('footer a')).filter((a) => {
        const r = a.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        logoComplete: logo.complete && logo.naturalWidth > 0,
        emailHeight: emailLink.getBoundingClientRect().height,
        cols,
        minLinkHeight: Math.min(...links.map((a) => a.getBoundingClientRect().height)),
        linkCount: links.length,
      };
    });

    expect(data.overflow, `${label}: horizontal overflow`).toBeLessThanOrEqual(0);
    expect(data.logoComplete, `${label}: footer logo loaded`).toBe(true);
    expect(data.linkCount, `${label}: footer links rendered`).toBeGreaterThanOrEqual(10);
    expect(data.minLinkHeight, `${label}: footer link tap target`).toBeGreaterThanOrEqual(44);

    const [brand, services, company, contact] = data.cols;
    expect(brand && services && company && contact, `${label}: four footer columns present`).toBeTruthy();

    if (viewport.width === 1440) {
      for (let i = 0; i < data.cols.length; i += 1) {
        for (let j = i + 1; j < data.cols.length; j += 1) {
          expect(overlaps(data.cols[i]!, data.cols[j]!), `${label}: col ${i} overlaps col ${j}`).toBe(false);
        }
      }
      expect(Math.abs(brand!.top - services!.top), `${label}: brand/services share top`).toBeLessThanOrEqual(4);
      expect(Math.abs(services!.top - company!.top), `${label}: services/company share top`).toBeLessThanOrEqual(4);
      expect(Math.abs(company!.top - contact!.top), `${label}: company/contact share top`).toBeLessThanOrEqual(4);
      expect(data.emailHeight, `${label}: email fits on one line`).toBeLessThanOrEqual(48);
    } else if (viewport.width === 1024) {
      expect(brand!.bottom, `${label}: brand sits above services`).toBeLessThanOrEqual(services!.top + 1);
      expect(Math.abs(services!.top - company!.top), `${label}: services/company share row`).toBeLessThanOrEqual(4);
      expect(Math.abs(company!.top - contact!.top), `${label}: company/contact share row`).toBeLessThanOrEqual(4);
      expect(overlaps(services!, company!), `${label}: services overlaps company`).toBe(false);
      expect(overlaps(company!, contact!), `${label}: company overlaps contact`).toBe(false);
      expect(data.emailHeight, `${label}: email fits on one line`).toBeLessThanOrEqual(48);
    } else {
      expect(brand!.bottom, `${label}: brand sits above services`).toBeLessThanOrEqual(services!.top + 1);
      expect(Math.abs(services!.top - company!.top), `${label}: services/company side-by-side`).toBeLessThanOrEqual(4);
      expect(overlaps(services!, company!), `${label}: services overlaps company`).toBe(false);
      expect(services!.bottom, `${label}: services above contact panel`).toBeLessThanOrEqual(contact!.top + 1);
      expect(company!.bottom, `${label}: company above contact panel`).toBeLessThanOrEqual(contact!.top + 1);
    }

    if (viewport.capture) {
      await footer.screenshot({ path: testInfo.outputPath(viewport.capture) });
    }
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/access-control', { waitUntil: 'networkidle' });
  await expect(page.locator('footer a[href="/access-control"]')).toHaveAttribute('aria-current', 'page');
});
