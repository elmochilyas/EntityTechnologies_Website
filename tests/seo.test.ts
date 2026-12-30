import { describe, expect, it } from 'vitest';
import { buildStructuredData } from '../src/server/seo';
import type { AppEnv } from '../src/server/db/types';

const prodEnv = {
  DB: {} as D1Database,
  MEDIA: {} as R2Bucket,
  ENVIRONMENT: 'production',
  SITE_ORIGIN: 'https://www.entitytechnologiesltd.co.uk',
  ACCESS_ISSUER: 'https://proud-pond-c695.cloudflareaccess.com',
  ACCESS_AUD: 'aud-123',
  ADMIN_EMAILS: 'owner@example.com',
  MAIL_FROM: 'Entity <notifications@send.entitytechnologiesltd.co.uk>',
  ENQUIRY_RECIPIENT: 'Enquiry@entitytechnologiesltd.co.uk',
  TURNSTILE_SECRET_KEY: 'ts-secret',
  RATE_LIMIT_SECRET: 'rl-secret',
} as AppEnv;

const company = {
  displayName: 'Entity Technologies',
  description: 'Commercial workplace technology installations across the UK.',
  publicPhone: '01213141218',
  publicEmail: 'enquiry@entitytechnologiesltd.co.uk',
  serviceAreas: ['United Kingdom'],
};

describe('buildStructuredData', () => {
  it('includes shared company contact details and WebSite alternateName on home', () => {
    const doc = buildStructuredData({
      env: prodEnv,
      slug: 'home',
      seo: {
        title: 'Entity Technologies Ltd.',
        description: 'UK commercial installations.',
        indexable: true,
      },
      company,
    });
    const graph = doc['@graph'] as Array<Record<string, unknown>>;
    const org = graph.find((node) => node['@type'] === 'Organization');
    const website = graph.find((node) => node['@type'] === 'WebSite');
    expect(org).toMatchObject({
      name: 'Entity Technologies',
      telephone: '01213141218',
      email: 'enquiry@entitytechnologiesltd.co.uk',
      areaServed: ['United Kingdom'],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: '01213141218',
        email: 'enquiry@entitytechnologiesltd.co.uk',
        availableLanguage: 'en-GB',
        areaServed: ['United Kingdom'],
      },
    });
    expect(website).toMatchObject({
      '@type': 'WebSite',
      name: 'Entity Technologies',
      alternateName: ['Entity Technologies', 'Entity Technologies Ltd'],
    });
  });

  it('includes Organization contact details and areaServed on service pages', () => {
    const doc = buildStructuredData({
      env: prodEnv,
      slug: 'access-control',
      seo: {
        title: 'Access Control | Entity Technologies Ltd.',
        description: 'Paxton access control and CCTV.',
        indexable: true,
      },
      heroDescription: 'Door entry and commercial CCTV systems.',
      company,
    });
    const graph = doc['@graph'] as Array<Record<string, unknown>>;
    const org = graph.find((node) => node['@type'] === 'Organization');
    const service = graph.find((node) => node['@type'] === 'Service');
    expect(org?.telephone).toBe('01213141218');
    expect(org?.email).toBe('enquiry@entitytechnologiesltd.co.uk');
    expect(service?.areaServed).toEqual(['United Kingdom']);
  });
});
