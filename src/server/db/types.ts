import type { AccessControlPageContent, CloudSolutionsPageContent, CompanySettings, ContactPageContent, HomePageContent, InfrastructurePageContent, OfferCategory, OfferContent, PageSlug, SeoMetadata, SectionKey } from '../../content/schemas/contracts';

export interface AppEnv {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS?: Fetcher;
  ENVIRONMENT?: string;
  SITE_ORIGIN?: string;
  ACCESS_ISSUER?: string;
  ACCESS_AUD?: string;
  ADMIN_EMAILS?: string;
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  ENQUIRY_RECIPIENT?: string;
}

export interface StoredPage {
  slug: PageSlug;
  draftSeo: SeoMetadata;
  publishedSeo: SeoMetadata;
  revision: number;
  publishedRevision: number;
  updatedAt: string | null;
  publishedAt: string | null;
  updatedBy: string | null;
}

export interface StoredSection {
  pageSlug: PageSlug;
  sectionKey: SectionKey;
  draftData: unknown;
  publishedData: unknown;
  schemaVersion: number;
}

export interface PageView {
  page: StoredPage;
  sections: StoredSection[];
}

export interface PublishedPageView {
  page: StoredPage;
  sections: Record<string, unknown>;
}

export interface PublishedOffer {
  id: string;
  slug: string;
  category: OfferCategory;
  content: OfferContent;
}

export interface PublishedHomeView {
  page: StoredPage;
  content: HomePageContent;
  offers: PublishedOffer[];
}

export interface PublishedAccessControlView {
  page: StoredPage;
  content: AccessControlPageContent;
  offers: PublishedOffer[];
}

export interface PublishedCloudSolutionsView {
  page: StoredPage;
  content: CloudSolutionsPageContent;
  offers: PublishedOffer[];
}

export interface PublishedInfrastructureView {
  page: StoredPage;
  content: InfrastructurePageContent;
  offers: PublishedOffer[];
}

export interface PublishedContactView {
  page: StoredPage;
  content: ContactPageContent;
  offers: PublishedOffer[];
  company: CompanySettings | null;
}

export interface AdminOffer {
  id: string;
  slug: string;
  draft: OfferContent;
  published: OfferContent | null;
  status: 'draft' | 'published' | 'archived';
  revision: number;
  publishedRevision: number;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
  publishedCategory: OfferCategory | null;
  publishedFeatured: boolean;
  publishedPosition: number;
}

export interface AdminAuditLog {
  id: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: string;
  revision: number | null;
  createdAt: string;
}

export type MutationResult =
  | { ok: true; revision: number }
  | { ok: false; code: 'CONFLICT' | 'NOT_FOUND' | 'VALIDATION'; message: string };
