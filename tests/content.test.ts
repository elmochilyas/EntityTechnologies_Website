import { describe, expect, it } from 'vitest';
import { heroSchema, homeHeroDefaults, validateSectionData } from '../src/content/schemas/contracts';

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
