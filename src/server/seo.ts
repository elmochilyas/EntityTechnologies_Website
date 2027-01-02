import { entryCanonicalPath, type CmsEntryType } from '../content/schemas/cms-entries';
import { seoSchema, type CompanySettings, type PageSlug, type SeoMetadata } from '../content/schemas/contracts';
import { readConfig } from './config';
import { ContentError } from './content/repository';
import type { AppEnv } from './db/types';

export const canonicalRoutes: Record<PageSlug, string> = {
  home: '/',
  'access-control': '/access-control',
  'cloud-solutions': '/cloud-solutions',
  'it-infrastructure': '/it-infrastructure',
  education: '/education',
  contact: '/contact',
};

export const COMPANIES_HOUSE_URL = 'https://find-and-update.company-information.service.gov.uk/company/17415524';

export type JsonLdDocument = Record<string, unknown>;

export interface FaqSchemaItem {
  question: string;
  answer: string;
}

function originFor(env: AppEnv) {
  const config = readConfig(env);
  const origin = new URL(config.SITE_ORIGIN);
  origin.search = '';
  origin.hash = '';
  origin.pathname = '';
  if (config.ENVIRONMENT === 'production' && origin.protocol !== 'https:') throw new Error('Production SITE_ORIGIN must use HTTPS');
  return origin.toString().replace(/\/$/, '');
}

export function canonicalUrl(env: AppEnv, path: string) {
  const origin = originFor(env);
  const parsed = new URL(path, `${origin}/`);
  const pathname = parsed.pathname === '/' ? '/' : `/${parsed.pathname.replace(/^\/+|\/+$/g, '')}`;
  return `${origin}${pathname}`;
}

export function sitemapUrl(env: AppEnv) {
  return canonicalUrl(env, '/sitemap.xml');
}

export function safeJsonLd(document: JsonLdDocument) {
  return (JSON.stringify(document) ?? '{}').replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

export function formatUkPhoneE164(raw: string): string {
  const digits = raw.replace(/[^+\d]/g, '');
  if (digits.startsWith('+')) return digits;
  if (digits.startsWith('00')) return `+${digits.slice(2)}`;
  if (digits.startsWith('0') && digits.length >= 10) return `+44${digits.slice(1)}`;
  return digits;
}

function organizationNode(origin: string, company: CompanySettings | null | undefined): JsonLdDocument {
  const phoneE164 = company?.publicPhone ? formatUkPhoneE164(company.publicPhone) : undefined;
  const sameAs = [...new Set([
    COMPANIES_HOUSE_URL,
    ...(company?.socialLinks?.map((link) => link.url) ?? []),
  ])];
  const node: JsonLdDocument = {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: company?.displayName ?? 'Entity Technologies Ltd',
    legalName: 'Entity Technologies Ltd',
    url: origin,
    foundingDate: '2026-08-24',
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'Companies House',
      value: '17415524',
    },
    logo: {
      '@type': 'ImageObject',
      url: `${origin}/icon-512.png`,
      width: 512,
      height: 512,
    },
    sameAs,
  };
  if (company?.description) node.description = company.description;
  if (phoneE164) node.telephone = phoneE164;
  if (company?.publicEmail) node.email = company.publicEmail;
  if (company?.serviceAreas?.length) node.areaServed = company.serviceAreas;
  if (phoneE164 || company?.publicEmail) {
    const contactPoint: JsonLdDocument = {
      '@type': 'ContactPoint',
      contactType: 'sales',
      availableLanguage: 'en-GB',
    };
    if (phoneE164) contactPoint.telephone = phoneE164;
    if (company?.publicEmail) contactPoint.email = company.publicEmail;
    if (company?.serviceAreas?.length) contactPoint.areaServed = company.serviceAreas;
    node.contactPoint = contactPoint;
  }
  return node;
}

function faqNode(canonical: string, faqs: FaqSchemaItem[] | undefined): JsonLdDocument | null {
  if (!faqs || faqs.length === 0) return null;
  const valid = faqs.filter((item) => item.question.trim() && item.answer.trim());
  if (!valid.length) return null;
  return {
    '@type': 'FAQPage',
    '@id': `${canonical}#faq`,
    mainEntity: valid.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

function breadcrumbNode(canonical: string, items: Array<{ name: string; url: string }>): JsonLdDocument {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildStructuredData(options: {
  env: AppEnv;
  slug: PageSlug;
  seo: SeoMetadata;
  heroDescription?: string;
  company?: CompanySettings | null;
  faqs?: FaqSchemaItem[];
}): JsonLdDocument {
  const origin = originFor(options.env);
  const canonical = canonicalUrl(options.env, canonicalRoutes[options.slug]);
  const organization = organizationNode(origin, options.company);
  const website = {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: origin,
    name: options.company?.displayName ?? 'Entity Technologies Ltd',
    alternateName: ['Entity Technologies', 'Entity Technologies Ltd'],
    inLanguage: 'en-GB',
    publisher: { '@id': `${origin}/#organization` },
  };
  let graph: JsonLdDocument[];
  if (options.slug === 'home') {
    const offerCatalog: JsonLdDocument = {
      '@type': 'OfferCatalog',
      '@id': `${origin}/#services`,
      name: 'Commercial Technology Services',
      itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Access Control & CCTV Installation', url: `${origin}/access-control` } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Cloud & Microsoft 365 Solutions', url: `${origin}/cloud-solutions` } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'IT Infrastructure & Interactive Screens', url: `${origin}/it-infrastructure` } },
      ],
    };
    organization.hasOfferCatalog = { '@id': `${origin}/#services` };
    graph = [organization, website, offerCatalog];
  } else if (options.slug === 'contact') {
    graph = [
      organization,
      {
        '@type': 'ContactPage',
        '@id': `${canonical}#contactpage`,
        url: canonical,
        name: options.seo.title,
        description: options.seo.description,
        inLanguage: 'en-GB',
        about: { '@id': `${origin}/#organization` },
      },
      breadcrumbNode(canonical, [
        { name: 'Home', url: `${origin}/` },
        { name: 'Contact', url: canonical },
      ]),
    ];
  } else if (options.slug === 'education') {
    const serviceNode: JsonLdDocument = {
      '@type': 'Service',
      '@id': `${canonical}#service`,
      name: 'Education Technology Solutions',
      serviceType: 'IT infrastructure, Wi-Fi, CCTV, access control, Microsoft 365 cloud migrations and ongoing support for schools, academies and multi-academy trusts',
      description: options.heroDescription ?? options.seo.description,
      url: canonical,
      provider: { '@id': `${origin}/#organization` },
      audience: {
        '@type': 'EducationalAudience',
        educationalRole: 'Schools, Academies, Multi-Academy Trusts and Central Trust Teams',
      },
    };
    if (options.company?.serviceAreas?.length) serviceNode.areaServed = options.company.serviceAreas;
    graph = [
      organization,
      serviceNode,
      breadcrumbNode(canonical, [
        { name: 'Home', url: `${origin}/` },
        { name: 'Education', url: canonical },
      ]),
    ];
  } else {
    const labels: Record<'access-control' | 'cloud-solutions' | 'it-infrastructure', { name: string; type: string }> = {
      'access-control': { name: 'Access Control & CCTV Installation', type: 'Paxton access control and commercial CCTV installation' },
      'cloud-solutions': { name: 'Cloud & Microsoft 365 Solutions', type: 'Microsoft 365, cloud migration, business email, SharePoint and identity management' },
      'it-infrastructure': { name: 'IT Infrastructure & Interactive Screens', type: 'Business networking, commercial Wi-Fi, structured cabling and interactive screen installation' },
    };
    const service = labels[options.slug];
    const serviceNode: JsonLdDocument = {
      '@type': 'Service',
      '@id': `${canonical}#service`,
      name: service.name,
      serviceType: service.type,
      description: options.heroDescription ?? options.seo.description,
      url: canonical,
      provider: { '@id': `${origin}/#organization` },
    };
    if (options.company?.serviceAreas?.length) serviceNode.areaServed = options.company.serviceAreas;
    graph = [
      organization,
      serviceNode,
      breadcrumbNode(canonical, [
        { name: 'Home', url: `${origin}/` },
        { name: service.name, url: canonical },
      ]),
    ];
    const faq = faqNode(canonical, options.faqs);
    if (faq) graph.push(faq);
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function buildServiceSpokeStructuredData(options: {
  env: AppEnv;
  slug: string;
  pillarSlug: 'access-control' | 'cloud-solutions' | 'it-infrastructure';
  pillarLabel: string;
  name: string;
  description: string;
  company?: CompanySettings | null;
  faqs?: FaqSchemaItem[];
}): JsonLdDocument {
  const origin = originFor(options.env);
  const canonical = canonicalUrl(options.env, `/${options.slug}`);
  const organization = organizationNode(origin, options.company);
  const serviceNode: JsonLdDocument = {
    '@type': 'Service',
    '@id': `${canonical}#service`,
    name: options.name,
    serviceType: options.name,
    description: options.description,
    url: canonical,
    provider: { '@id': `${origin}/#organization` },
  };
  if (options.company?.serviceAreas?.length) serviceNode.areaServed = options.company.serviceAreas;
  const graph: JsonLdDocument[] = [
    organization,
    serviceNode,
    breadcrumbNode(canonical, [
      { name: 'Home', url: `${origin}/` },
      { name: options.pillarLabel, url: `${origin}/${options.pillarSlug}` },
      { name: options.name, url: canonical },
    ]),
  ];
  const faq = faqNode(canonical, options.faqs);
  if (faq) graph.push(faq);
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function buildArticleStructuredData(options: {
  env: AppEnv;
  path: string;
  headline: string;
  description: string;
  authorName: string;
  datePublished: string | null;
  dateModified: string | null;
  company?: CompanySettings | null;
  faqs?: FaqSchemaItem[];
}): JsonLdDocument {
  const origin = originFor(options.env);
  const canonical = canonicalUrl(options.env, options.path);
  const organization = organizationNode(origin, options.company);
  const article: JsonLdDocument = {
    '@type': 'TechArticle',
    '@id': `${canonical}#article`,
    headline: options.headline,
    description: options.description,
    url: canonical,
    inLanguage: 'en-GB',
    author: { '@type': 'Organization', name: options.authorName, '@id': `${origin}/#organization` },
    publisher: { '@id': `${origin}/#organization` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
  };
  if (options.datePublished) article.datePublished = options.datePublished;
  if (options.dateModified) article.dateModified = options.dateModified;
  const graph: JsonLdDocument[] = [
    organization,
    article,
    breadcrumbNode(canonical, [
      { name: 'Home', url: `${origin}/` },
      { name: 'Insights', url: `${origin}/insights` },
      { name: options.headline, url: canonical },
    ]),
  ];
  const faq = faqNode(canonical, options.faqs);
  if (faq) graph.push(faq);
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function buildWebPageStructuredData(options: {
  env: AppEnv;
  path: string;
  pageType: 'WebPage' | 'AboutPage' | 'CollectionPage';
  name: string;
  description: string;
  breadcrumbLabel: string;
  company?: CompanySettings | null;
  faqs?: FaqSchemaItem[];
}): JsonLdDocument {
  const origin = originFor(options.env);
  const canonical = canonicalUrl(options.env, options.path);
  const organization = organizationNode(origin, options.company);
  const graph: JsonLdDocument[] = [
    organization,
    {
      '@type': options.pageType,
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: options.name,
      description: options.description,
      inLanguage: 'en-GB',
      about: { '@id': `${origin}/#organization` },
      isPartOf: { '@id': `${origin}/#website` },
    },
    breadcrumbNode(canonical, [
      { name: 'Home', url: `${origin}/` },
      { name: options.breadcrumbLabel, url: canonical },
    ]),
  ];
  const faq = faqNode(canonical, options.faqs);
  if (faq) graph.push(faq);
  return { '@context': 'https://schema.org', '@graph': graph };
}

export interface SitemapRecord {
  path: string;
  seo: SeoMetadata;
  lastmod: string | null;
}

function reliableDate(value: unknown) {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) return null;
  return new Date(value).toISOString();
}

export async function getSitemapRecords(
  db: D1Database,
  options: { includePrivacyPolicy?: boolean } = {},
): Promise<SitemapRecord[]> {
  const [pages, latestOffers] = await db.batch([
    db.prepare('SELECT slug, published_seo, published_revision, published_at FROM pages WHERE published_revision > 0'),
    db.prepare("SELECT MAX(published_at) AS latest_offer FROM offers WHERE status = 'published'"),
  ]);
  const pageRows = (pages as D1Result<Record<string, unknown>>).results ?? [];
  const latestOfferDate = reliableDate((latestOffers as D1Result<Record<string, unknown>> | undefined)?.results?.[0]?.latest_offer);
  const offerBearingSlugs = new Set<PageSlug>(['home', 'access-control', 'cloud-solutions', 'it-infrastructure']);

  const records: SitemapRecord[] = pageRows.flatMap((row) => {
    const rowSlug = typeof row.slug === 'string' ? row.slug : '';
    const parsedSlug = Object.prototype.hasOwnProperty.call(canonicalRoutes, rowSlug) ? rowSlug as PageSlug : null;
    const seo = seoSchema.safeParse(JSON.parse(String(row.published_seo)));
    if (!parsedSlug || !seo.success) throw new ContentError('INFRASTRUCTURE', 'Published sitemap metadata is invalid');
    // Use each page's genuine published timestamp; only fold offer updates into offer-bearing routes.
    const pageDate = reliableDate(row.published_at);
    const dates = [pageDate, offerBearingSlugs.has(parsedSlug) ? latestOfferDate : null]
      .filter((value): value is string => Boolean(value))
      .sort();
    return [{ path: canonicalRoutes[parsedSlug], seo: seo.data, lastmod: dates.at(-1) ?? null }];
  });

  // Include published Phase 02 CMS entries with genuine per-entry content_modified_at.
  try {
    const entryRows = await db
      .prepare(
        "SELECT entry_type, slug, published_seo, published_at, content_modified_at FROM cms_entries WHERE status = 'published' AND published_seo IS NOT NULL ORDER BY entry_type ASC, slug ASC",
      )
      .all<Record<string, unknown>>();
    let latestGuideDate: string | null = null;
    let hasPublishedGuides = false;
    let latestCaseDate: string | null = null;
    let hasPublishedCases = false;
    for (const row of entryRows.results) {
      const entryType = row.entry_type as CmsEntryType;
      const slug = String(row.slug);
      const seo = seoSchema.safeParse(JSON.parse(String(row.published_seo)));
      if (!seo.success) continue;
      const modified = reliableDate(row.content_modified_at) ?? reliableDate(row.published_at);
      if (entryType === 'guide') {
        hasPublishedGuides = true;
        if (modified && (!latestGuideDate || modified > latestGuideDate)) latestGuideDate = modified;
      }
      if (entryType === 'case_study') {
        hasPublishedCases = true;
        if (modified && (!latestCaseDate || modified > latestCaseDate)) latestCaseDate = modified;
      }
      records.push({
        path: entryCanonicalPath(entryType, slug),
        seo: seo.data,
        lastmod: modified,
      });
    }
    if (hasPublishedGuides) {
      records.push({
        path: '/insights',
        seo: { title: 'Insights & Guides', description: 'UK commercial technology guides.', indexable: true },
        lastmod: latestGuideDate,
      });
    }
    if (hasPublishedCases) {
      records.push({
        path: '/case-studies',
        seo: { title: 'Case Studies', description: 'Completed installation case studies.', indexable: true },
        lastmod: latestCaseDate,
      });
    }
  } catch {
    // Gracefully omit if cms_entries migration has not run yet.
  }

  if (options.includePrivacyPolicy) {
    records.push({
      path: '/privacy-policy',
      seo: { title: 'Privacy Policy', description: 'Privacy policy.', indexable: true },
      lastmod: null,
    });
  }

  return records;
}
