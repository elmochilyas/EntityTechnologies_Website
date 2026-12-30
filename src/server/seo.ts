import { seoSchema, type CompanySettings, type PageSlug, type SeoMetadata } from '../content/schemas/contracts';
import { readConfig } from './config';
import { ContentError } from './content/repository';
import type { AppEnv } from './db/types';

export const canonicalRoutes: Record<PageSlug, string> = {
  home: '/',
  'access-control': '/access-control',
  'cloud-solutions': '/cloud-solutions',
  'it-infrastructure': '/it-infrastructure',
  contact: '/contact',
};

export type JsonLdDocument = Record<string, unknown>;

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

function organizationNode(origin: string, company: CompanySettings | null | undefined): JsonLdDocument {
  const node: JsonLdDocument = {
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: company?.displayName ?? 'Entity Technologies Ltd.',
    url: origin,
    logo: {
      '@type': 'ImageObject',
      url: `${origin}/icon-512.png`,
      width: 512,
      height: 512,
    },
  };
  if (company?.description) node.description = company.description;
  if (company?.publicPhone) node.telephone = company.publicPhone;
  if (company?.publicEmail) node.email = company.publicEmail;
  if (company?.serviceAreas?.length) node.areaServed = company.serviceAreas;
  if (company?.publicPhone || company?.publicEmail) {
    const contactPoint: JsonLdDocument = {
      '@type': 'ContactPoint',
      contactType: 'sales',
      availableLanguage: 'en-GB',
    };
    if (company.publicPhone) contactPoint.telephone = company.publicPhone;
    if (company.publicEmail) contactPoint.email = company.publicEmail;
    if (company.serviceAreas?.length) contactPoint.areaServed = company.serviceAreas;
    node.contactPoint = contactPoint;
  }
  if (company?.socialLinks?.length) node.sameAs = company.socialLinks.map((link) => link.url);
  return node;
}

function breadcrumbNode(canonical: string, label: string, origin: string): JsonLdDocument {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
      { '@type': 'ListItem', position: 2, name: label, item: canonical },
    ],
  };
}

export function buildStructuredData(options: { env: AppEnv; slug: PageSlug; seo: SeoMetadata; heroDescription?: string; company?: CompanySettings | null }): JsonLdDocument {
  const origin = originFor(options.env);
  const canonical = canonicalUrl(options.env, canonicalRoutes[options.slug]);
  const organization = organizationNode(origin, options.company);
  const website = {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: origin,
    name: options.company?.displayName ?? 'Entity Technologies Ltd.',
    alternateName: ['Entity Technologies', 'Entity Technologies Ltd'],
    publisher: { '@id': `${origin}/#organization` },
  };
  let graph: JsonLdDocument[];
  if (options.slug === 'home') {
    graph = [organization, website];
  } else if (options.slug === 'contact') {
    graph = [
      organization,
      { '@type': 'ContactPage', '@id': `${canonical}#contactpage`, url: canonical, name: options.seo.title, description: options.seo.description, about: { '@id': `${origin}/#organization` } },
      breadcrumbNode(canonical, 'Contact', origin),
    ];
  } else {
    const labels: Record<'access-control' | 'cloud-solutions' | 'it-infrastructure', { name: string; type: string }> = {
      'access-control': { name: 'Access Control & CCTV Installation', type: 'Paxton access control and commercial CCTV installation' },
      'cloud-solutions': { name: 'Cloud & Microsoft 365 Solutions', type: 'Microsoft 365, cloud migration, business email, SharePoint and identity management' },
      'it-infrastructure': { name: 'IT Infrastructure & Interactive Screens', type: 'Business networking, commercial Wi-Fi, structured cabling and interactive screen installation' },
    };
    const service = labels[options.slug];
    const serviceNode: JsonLdDocument = { '@type': 'Service', '@id': `${canonical}#service`, name: service.name, serviceType: service.type, description: options.heroDescription ?? options.seo.description, url: canonical, provider: { '@id': `${origin}/#organization` } };
    if (options.company?.serviceAreas?.length) serviceNode.areaServed = options.company.serviceAreas;
    graph = [
      organization,
      serviceNode,
      breadcrumbNode(canonical, service.name, origin),
    ];
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export interface SitemapRecord { slug: PageSlug; seo: SeoMetadata; publishedAt: string | null; }

function reliableDate(value: unknown) {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) return null;
  return new Date(value).toISOString();
}

export async function getSitemapRecords(db: D1Database): Promise<SitemapRecord[]> {
  const [pages, latestOffers, latestSettings] = await db.batch([
    db.prepare('SELECT slug, published_seo, published_revision, published_at FROM pages WHERE published_revision > 0'),
    db.prepare("SELECT MAX(published_at) AS latest_offer FROM offers WHERE status = 'published'"),
    db.prepare("SELECT updated_at AS latest_settings FROM site_settings WHERE key = 'public_company'"),
  ]);
  const pageRows = (pages as D1Result<Record<string, unknown>>).results ?? [];
  const sharedRows = [
    (latestOffers as D1Result<Record<string, unknown>> | undefined)?.results?.[0],
    (latestSettings as D1Result<Record<string, unknown>> | undefined)?.results?.[0],
  ];
  const sharedLastMod = [reliableDate(sharedRows[0]?.latest_offer), reliableDate(sharedRows[1]?.latest_settings)].filter((value): value is string => Boolean(value)).sort().at(-1) ?? null;
  return pageRows.flatMap((row) => {
    const rowSlug = typeof row.slug === 'string' ? row.slug : '';
    const parsedSlug = Object.prototype.hasOwnProperty.call(canonicalRoutes, rowSlug) ? rowSlug as PageSlug : null;
    const seo = seoSchema.safeParse(JSON.parse(String(row.published_seo)));
    if (!parsedSlug || !seo.success) throw new ContentError('INFRASTRUCTURE', 'Published sitemap metadata is invalid');
    const pageDate = reliableDate(row.published_at);
    const dates = [pageDate, sharedLastMod].filter((value): value is string => Boolean(value)).sort();
    return [{ slug: parsedSlug, seo: seo.data, publishedAt: dates.at(-1) ?? null }];
  });
}
