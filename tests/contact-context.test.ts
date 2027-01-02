import { describe, expect, it } from 'vitest';
import { resolveContactContext } from '../src/content/contact';
import { offerSchema } from '../src/content/schemas/contracts';
import type { PublishedOffer } from '../src/server/db/types';

const offer = (category: 'access-control' | 'cloud-solutions' | 'it-infrastructure', slug: string): PublishedOffer => ({
  id: `${category}-1`,
  slug,
  category,
  content: offerSchema.parse({
    name: 'Approved published offer',
    headline: 'A considered technology starting point',
    category,
    summary: 'A published offer used to verify context handling.',
    description: 'A published offer used to verify context handling in the contact route.',
    inclusions: ['Requirements discussion'],
    image: null,
    ctaLabel: 'Discuss this offer',
    featured: true,
    position: 1,
  }),
});

describe('contact context', () => {
  it('starts with no selected service or type', () => {
    expect(resolveContactContext(new URLSearchParams(), [])).toMatchObject({ services: [], type: null, offer: null, notice: null });
  });

  it('prefills a service and enquiry type from safe query parameters', () => {
    expect(resolveContactContext(new URLSearchParams('service=cloud-solutions&type=consultation'), [])).toMatchObject({ services: ['cloud-solutions'], type: 'consultation' });
    expect(resolveContactContext(new URLSearchParams('service=not-a-service&type=unsafe'), [])).toMatchObject({ services: [], type: null });
  });

  it('attaches only a published offer and derives its service when needed', () => {
    const published = offer('it-infrastructure', 'network-foundation');
    const context = resolveContactContext(new URLSearchParams('offer=network-foundation&type=upgrade'), [published]);
    expect(context.services).toEqual(['it-infrastructure']);
    expect(context.type).toBe('upgrade');
    expect(context.offer?.slug).toBe('network-foundation');
  });

  it('does not attach an unknown offer', () => {
    expect(resolveContactContext(new URLSearchParams('service=access-control&offer=draft-only'), [])).toMatchObject({ services: ['access-control'], offer: null, notice: 'That offer is no longer available. You can still tell us what you need.' });
  });

  it('rejects an offer that belongs to a different service', () => {
    const published = offer('cloud-solutions', 'cloud-foundation');
    const context = resolveContactContext(new URLSearchParams('service=access-control&offer=cloud-foundation'), [published]);
    expect(context.services).toEqual(['access-control']);
    expect(context.offer).toBeNull();
    expect(context.notice).toContain('does not belong');
  });

  it('resolves valid capabilities and derives parent service cleanly', () => {
    const fromCap = resolveContactContext(new URLSearchParams('capability=magnetic-locks'), []);
    expect(fromCap.services).toEqual(['access-control']);
    expect(fromCap.capability?.id).toBe('magnetic-locks');
    expect(fromCap.capability?.label).toBe('Magnetic locks');

    const mismatched = resolveContactContext(new URLSearchParams('service=cloud-solutions&capability=magnetic-locks'), []);
    expect(mismatched.services).toEqual(['cloud-solutions']);
    expect(mismatched.capability).toBeNull();

    const invalid = resolveContactContext(new URLSearchParams('capability=not-valid'), []);
    expect(invalid.services).toEqual([]);
    expect(invalid.capability).toBeNull();
  });

  it('resolves Education sector and organisation type without selecting a technical service', () => {
    const edu = resolveContactContext(new URLSearchParams('sector=education'), []);
    expect(edu.sector).toBe('education');
    expect(edu.organisationType).toBeNull();
    expect(edu.services).toEqual([]);

    const eduWithOrg = resolveContactContext(new URLSearchParams('sector=education&organisationType=multi-academy-trust&type=support'), []);
    expect(eduWithOrg.sector).toBe('education');
    expect(eduWithOrg.organisationType).toBe('multi-academy-trust');
    expect(eduWithOrg.type).toBe('support');
    expect(eduWithOrg.services).toEqual([]);

    const orgWithoutSector = resolveContactContext(new URLSearchParams('organisationType=school'), []);
    expect(orgWithoutSector.sector).toBeNull();
    expect(orgWithoutSector.organisationType).toBeNull();

    const invalidSector = resolveContactContext(new URLSearchParams('sector=retail'), []);
    expect(invalidSector.sector).toBeNull();

    const serviceAlias = resolveContactContext(new URLSearchParams('service=education'), []);
    expect(serviceAlias.sector).toBe('education');
    expect(serviceAlias.services).toEqual([]);
  });
});
