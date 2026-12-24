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
    name: 'AccessExplorer',
    route: '/access-control',
    section: '[data-access-explorer]',
    triggers: '[data-access-explorer] [data-explorer-tab]',
    visual: '[data-access-explorer] .explorer-panels',
    controls: '[data-access-explorer] .explorer-tabs',
    cta: '[data-access-explorer] .explorer-panel__link',
  },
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
    name: 'InfrastructureHero (hotspots)',
    route: '/it-infrastructure',
    section: '[data-infra-hero]',
    triggers: '[data-infra-hero] [data-hotspot-id]',
    visual: '[data-infra-hero] .infra-hero__visual',
    controls: '[data-infra-hero] .infra-annotations',
    includeInitialClosed: true,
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
      if (r.top < 80 || r.bottom > window.innerHeight - 20) {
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

  // AccessExplorer keyboard + inert
  await page.goto('/access-control', { waitUntil: 'networkidle' });
  await scrollToSection(page, '[data-access-explorer]');
  const aeTabs = page.locator('[data-access-explorer] [data-explorer-tab]');
  await aeTabs.first().focus();
  await page.keyboard.press('ArrowDown');
  await waitStable(page, 180);
  await expect(aeTabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  expect(
    await page
      .locator('[data-access-explorer] [data-explorer-panel]')
      .first()
      .evaluate((el) => (el as HTMLElement).inert && el.getAttribute('aria-hidden') === 'true'),
  ).toBe(true);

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

test('interactive components remain stable under RTL direction and enlarged text', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile' && testInfo.project.name !== 'desktop', 'Covers desktop and mobile representative viewports.');
  test.setTimeout(90_000);
  const targets = [
    INTERACTIVE_COMPONENTS.find((s) => s.name === 'CloudCapabilities')!,
    INTERACTIVE_COMPONENTS.find((s) => s.name === 'CloudEcosystem')!,
    INTERACTIVE_COMPONENTS.find((s) => s.name === 'InfrastructureFloorplan')!,
    INTERACTIVE_COMPONENTS.find((s) => s.name === 'AccessExplorer')!,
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
