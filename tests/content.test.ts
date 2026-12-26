import { describe, expect, it } from 'vitest';
import { accessBenefitsSchema, accessCapabilitiesSchema, accessCctvDefaults, accessCctvSchema, accessSolutionsDefaults, accessSolutionsSchema, cloudCapabilitiesSchema, heroSchema, homeFeaturedDefaults, homeFeaturedSchema, homeHeroDefaults, infrastructureScreensDefaults, infrastructureScreensSchema, serviceHeroSchema, validateSectionData } from '../src/content/schemas/contracts';

describe('homepage hero contract', () => {
  it('accepts the approved initial content', () => {
    expect(heroSchema.safeParse(homeHeroDefaults).success).toBe(true);
    expect(homeHeroDefaults.headingPrefix).toBe('One partner to');
    expect(homeHeroDefaults.lines).toEqual([
      'protect every entrance.',
      'modernise your cloud.',
      'strengthen your network.',
    ]);
  });

  it('remains backwards compatible when optional headingPrefix is omitted and rejects unsafe prefixes', () => {
    const { headingPrefix: _omitted, ...legacy } = homeHeroDefaults;
    expect(heroSchema.safeParse(legacy).success).toBe(true);
    expect(heroSchema.safeParse({ ...homeHeroDefaults, headingPrefix: '<script>alert(1)</script>' }).success).toBe(false);
    expect(heroSchema.safeParse({ ...homeHeroDefaults, headingPrefix: 'x'.repeat(61) }).success).toBe(false);
  });

  it('requires exactly three headline lines', () => {
    expect(heroSchema.safeParse({ ...homeHeroDefaults, lines: ['one', 'two'] }).success).toBe(false);
    expect(heroSchema.safeParse({ ...homeHeroDefaults, lines: ['one', 'two', 'three', 'four'] }).success).toBe(false);
  });

  it('rejects missing, oversized and executable-looking text', () => {
    expect(heroSchema.safeParse({ ...homeHeroDefaults, description: '' }).success).toBe(false);
    expect(heroSchema.safeParse({ ...homeHeroDefaults, lines: ['<script>alert(1)</script>', 'two', 'three'] }).success).toBe(false);
    expect(heroSchema.safeParse({ ...homeHeroDefaults, primaryCtaLabel: 'x'.repeat(41) }).success).toBe(false);
  });

  it('rejects unsupported sections and unimplemented registered sections', () => {
    expect(validateSectionData('home', 'not-a-section', {})).toMatchObject({ success: false });
    expect(validateSectionData('home', 'services', { enabled: true })).toMatchObject({ success: false });
  });
});

describe('access control & CCTV hero and benefits contracts', () => {
  it('accepts optional breadcrumbLabel on serviceHeroSchema', () => {
    const base = {
      eyebrow: 'COMMERCIAL SECURITY SOLUTIONS',
      heading: 'Control who enters. See what matters.',
      description: 'Secure your premises with professionally installed Paxton access control and CCTV systems, tailored to your business.',
      primaryCtaLabel: 'Request a quotation',
      secondaryCtaLabel: 'Explore our solutions',
      image: null,
    };
    expect(serviceHeroSchema.safeParse(base).success).toBe(true);
    expect(serviceHeroSchema.safeParse({ ...base, breadcrumbLabel: 'Access Control & CCTV' }).success).toBe(true);
    expect(serviceHeroSchema.safeParse({ ...base, breadcrumbLabel: '<script>x</script>' }).success).toBe(false);
  });

  it('accepts both new described benefits and legacy items without description', () => {
    const described = {
      items: [
        { id: 'secure-entry', label: 'Secure entry', description: 'Control who enters your premises.', icon: 'shield-check' },
        { id: 'cctv-coverage', label: 'CCTV coverage', description: 'Monitor important areas.', icon: 'camera' },
        { id: 'access-rights', label: 'Access rights', description: 'Manage staff and visitor permissions.', icon: 'key-round' },
        { id: 'easy-management', label: 'Easy management', description: 'Adapt access as your needs change.', icon: 'settings-2' },
      ],
    };
    const legacy = {
      items: [
        { id: 'protect-premises', label: 'Protect your premises', icon: 'shield-check' },
        { id: 'authorised-access', label: 'Manage authorised access', icon: 'key-round' },
        { id: 'multiple-entrances', label: 'Control multiple entrances', icon: 'door-open' },
        { id: 'simplify-management', label: 'Simplify access management', icon: 'settings-2' },
      ],
    };
    expect(accessBenefitsSchema.safeParse(described).success).toBe(true);
    expect(accessBenefitsSchema.safeParse(legacy).success).toBe(true);
  });

  it('validates accessSolutionsSchema with both required services and rejects duplicates or unsafe text', () => {
    expect(accessSolutionsSchema.safeParse(accessSolutionsDefaults).success).toBe(true);
    expect(validateSectionData('access-control', 'solutions', accessSolutionsDefaults).success).toBe(true);
    expect(
      accessSolutionsSchema.safeParse({
        ...accessSolutionsDefaults,
        items: [
          accessSolutionsDefaults.items[0],
          { ...accessSolutionsDefaults.items[1], image: { mediaId: '11111111-1111-4111-8111-111111111111', altOverride: 'Approved CCTV install', decorative: false } },
        ],
      }).success,
    ).toBe(true);
    expect(
      accessSolutionsSchema.safeParse({
        ...accessSolutionsDefaults,
        items: [accessSolutionsDefaults.items[0], accessSolutionsDefaults.items[0]],
      }).success,
    ).toBe(false);
    expect(
      accessSolutionsSchema.safeParse({
        ...accessSolutionsDefaults,
        heading: '<script>alert(1)</script>',
      }).success,
    ).toBe(false);
  });

  it('validates Task 14 featured, CCTV, interactive screens and expanded capability schemas', () => {
    expect(homeFeaturedSchema.safeParse(homeFeaturedDefaults).success).toBe(true);
    expect(validateSectionData('home', 'featured', homeFeaturedDefaults).success).toBe(true);
    expect(accessCctvSchema.safeParse(accessCctvDefaults).success).toBe(true);
    expect(validateSectionData('access-control', 'cctv', accessCctvDefaults).success).toBe(true);
    expect(infrastructureScreensSchema.safeParse(infrastructureScreensDefaults).success).toBe(true);
    expect(validateSectionData('it-infrastructure', 'screens', infrastructureScreensDefaults).success).toBe(true);
    expect(
      homeFeaturedSchema.safeParse({
        ...homeFeaturedDefaults,
        items: [homeFeaturedDefaults.items[0], homeFeaturedDefaults.items[0], homeFeaturedDefaults.items[2]],
      }).success,
    ).toBe(false);
    expect(
      accessCapabilitiesSchema.safeParse({
        eyebrow: 'EQUIPMENT',
        heading: 'Hardware',
        intro: 'Six Paxton items.',
        items: [
          { id: 'door-entry-systems', title: 'Door entry', description: 'Entry', image: null, ctaLabel: 'Ask' },
          { id: 'magnetic-locks', title: 'Maglocks', description: 'Locks', image: null, ctaLabel: 'Ask' },
          { id: 'access-cards-and-fobs', title: 'Fobs', description: 'Fobs', image: null, ctaLabel: 'Ask' },
          { id: 'readers-and-controllers', title: 'Readers', description: 'Readers', image: null, ctaLabel: 'Ask' },
          { id: 'wireless-door-handles', title: 'Handles', description: 'Handles', image: null, ctaLabel: 'Ask' },
          { id: 'entry-panels-and-monitors', title: 'Monitors', description: 'Monitors', image: null, ctaLabel: 'Ask' },
        ],
      }).success,
    ).toBe(true);
    expect(
      cloudCapabilitiesSchema.safeParse({
        eyebrow: 'CLOUD',
        heading: 'Cloud',
        intro: 'Six cloud services.',
        items: [
          { id: 'microsoft-365', label: 'M365', benefit: 'Work', description: 'Desc', ctaLabel: 'Ask' },
          { id: 'cloud-migrations', label: 'Migrations', benefit: 'Move', description: 'Desc', ctaLabel: 'Ask' },
          { id: 'business-email', label: 'Email', benefit: 'Mail', description: 'Desc', ctaLabel: 'Ask' },
          { id: 'sharepoint', label: 'SharePoint', benefit: 'Files', description: 'Desc', ctaLabel: 'Ask' },
          { id: 'identity-management', label: 'Identity', benefit: 'Access', description: 'Desc', ctaLabel: 'Ask' },
          { id: 'cloud-support', label: 'Support', benefit: 'Help', description: 'Desc', ctaLabel: 'Ask' },
        ],
      }).success,
    ).toBe(true);
  });
});
