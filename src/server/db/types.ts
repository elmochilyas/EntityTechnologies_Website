import type { AccessControlPageContent, CloudSolutionsPageContent, CompanySettings, ContactPageContent, EducationOrganisationType, EducationPageContent, EnquirySector, HomePageContent, InfrastructurePageContent, OfferCategory, OfferContent, PageSlug, SeoMetadata, SectionKey } from '../../content/schemas/contracts';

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
  RATE_LIMIT_SECRET?: string;
  CONTACT_SUBMISSIONS_ENABLED?: string;
  CONTACT_PRIVACY_APPROVED?: string;
  ANALYTICS_ENABLED?: string;
  GA_MEASUREMENT_ID?: string;
  INDEXNOW_KEY?: string;
  AI_TRAINING_CRAWLERS_DISALLOW?: string;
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
  targetKeyword?: string | null;
  secondaryKeywords?: string[] | null;
}

export interface SeoRedirectRecord {
  id: string;
  sourcePath: string;
  targetPath: string;
  statusCode: 301 | 302;
  enabled: boolean;
  note: string | null;
  createdAt: string;
  updatedAt: string;
  updatedBy: string | null;
}

export interface IndexNowSubmissionRecord {
  id: string;
  urls: string[];
  triggerAction: string;
  httpStatus: number | null;
  responseExcerpt: string | null;
  createdAt: string;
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

export interface PublishedEducationView {
  page: StoredPage;
  content: EducationPageContent;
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

export type EnquiryStatus = 'new' | 'in_progress' | 'resolved' | 'archived';
export type EnquiryEmailStatus = 'pending' | 'sending' | 'accepted' | 'failed' | 'unknown';

export interface AdminEnquirySummary {
  id: string;
  createdAt: string;
  fullName: string;
  company: string | null;
  services: string[];
  sector: EnquirySector | null;
  status: EnquiryStatus;
  emailStatus: EnquiryEmailStatus;
}

export interface AdminEnquiry extends AdminEnquirySummary {
  submissionKey: string;
  email: string;
  phone: string | null;
  location: string | null;
  type: string | null;
  organisationType: EducationOrganisationType | null;
  offerId: string | null;
  offerName: string | null;
  message: string;
  updatedAt: string;
  emailAttempts: number;
  emailAttemptKey: string | null;
  emailFirstAttemptAt: string | null;
  emailLastAttemptAt: string | null;
  providerId: string | null;
  emailErrorCode: string | null;
  notificationFingerprint: string | null;
}

export interface AdminMedia {
  id: string;
  mimeType: string;
  byteSize: number;
  width: number;
  height: number;
  altText: string;
  sourceNote: string | null;
  approvalState: 'draft' | 'approved';
  publicAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  createdBy: string;
  revision: number;
}

export type MutationResult =
  | { ok: true; revision: number }
  | { ok: false; code: 'CONFLICT' | 'NOT_FOUND' | 'VALIDATION'; message: string };
