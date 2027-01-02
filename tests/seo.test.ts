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
      legalName: 'Entity Technologies Ltd',
      foundingDate: '2026-08-24',
      telephone: '+441213141218',
      email: 'enquiry@entitytechnologiesltd.co.uk',
      areaServed: ['United Kingdom'],
      identifier: {
        '@type': 'PropertyValue',
        propertyID: 'Companies House',
        value: '17415524',
      },
      sameAs: expect.arrayContaining([
        'https://find-and-update.company-information.service.gov.uk/company/17415524',
      ]),
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: '+441213141218',
        email: 'enquiry@entitytechnologiesltd.co.uk',
        availableLanguage: 'en-GB',
        areaServed: ['United Kingdom'],
      },
    });
    expect(org?.hasOfferCatalog).toEqual({ '@id': 'https://www.entitytechnologiesltd.co.uk/#services' });
    expect(graph.some((node) => node['@type'] === 'OfferCatalog')).toBe(true);
    expect(website).toMatchObject({
      '@type': 'WebSite',
      name: 'Entity Technologies',
      alternateName: ['Entity Technologies', 'Entity Technologies Ltd'],
    });
  });

  it('includes Organization contact details, areaServed, and FAQPage on service pages', () => {
    const doc = buildStructuredData({
      env: prodEnv,
      slug: 'access-control',
      seo: {
        title: 'Access Control & CCTV Installation | Entity Technologies',
        description: 'Paxton access control and CCTV.',
        indexable: true,
      },
      heroDescription: 'Door entry and commercial CCTV systems.',
      company,
      faqs: [{ question: 'Can existing doors be used?', answer: 'Yes, subject to survey.' }],
    });
    const graph = doc['@graph'] as Array<Record<string, unknown>>;
    const org = graph.find((node) => node['@type'] === 'Organization');
    const service = graph.find((node) => node['@type'] === 'Service');
    const faq = graph.find((node) => node['@type'] === 'FAQPage');
    expect(org?.telephone).toBe('+441213141218');
    expect(org?.email).toBe('enquiry@entitytechnologiesltd.co.uk');
    expect(service?.areaServed).toEqual(['United Kingdom']);
    expect(faq).toMatchObject({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Can existing doors be used?',
          acceptedAnswer: { '@type': 'Answer', text: 'Yes, subject to survey.' },
        },
      ],
    });
  });

  it('emits Organization, EducationalAudience Service, and BreadcrumbList on /education', () => {
    const doc = buildStructuredData({
      env: prodEnv,
      slug: 'education',
      seo: {
        title: 'IT Solutions for Schools & Academies | Entity Technologies',
        description: 'IT infrastructure, Wi-Fi, CCTV, access control and cloud solutions for schools.',
        indexable: true,
      },
      heroDescription: 'Entity Technologies provides reliable IT infrastructure, security and cloud solutions to schools.',
      company,
    });
    const graph = doc['@graph'] as Array<Record<string, unknown>>;
    const service = graph.find((node) => node['@type'] === 'Service');
    const breadcrumb = graph.find((node) => node['@type'] === 'BreadcrumbList');
    expect(service).toMatchObject({
      '@type': 'Service',
      '@id': 'https://www.entitytechnologiesltd.co.uk/education#service',
      name: 'Education Technology Solutions',
      provider: { '@id': 'https://www.entitytechnologiesltd.co.uk/#organization' },
      areaServed: ['United Kingdom'],
      audience: { '@type': 'EducationalAudience' },
    });
    expect(breadcrumb).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.entitytechnologiesltd.co.uk/' },
        { '@type': 'ListItem', position: 2, name: 'Education', item: 'https://www.entitytechnologiesltd.co.uk/education' },
      ],
    });
  });
});
