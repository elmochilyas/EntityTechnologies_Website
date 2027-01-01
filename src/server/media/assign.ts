import { z } from 'zod';
import { findCoreMediaSlot, writeSlotImage } from '../../content/media-slots';
import { entryCanonicalPath } from '../../content/schemas/cms-entries';
import {
  accessCctvDefaults,
  accessSolutionsDefaults,
  homeFeaturedDefaults,
  imageRefSchema,
  infrastructureScreensDefaults,
  pageSlugSchema,
  type ImageReference,
} from '../../content/schemas/contracts';
import { getOffer, publishOffer, saveOfferDraft, saveSeoDraft } from '../admin/repository';
import { getAdminCmsEntry, publishCmsEntry, saveCmsEntryDraft } from '../cms/entries-repository';
import { ContentError, getPageView, publishPage, saveSectionDraft } from '../content/repository';
import type { AppEnv } from '../db/types';
import { canonicalRoutes } from '../seo';
import { submitIndexNow } from '../seo/indexnow';

const pageSectionAssignSchema = z.object({
  targetType: z.literal('page_section'),
  pageSlug: pageSlugSchema,
  sectionKey: z.string().trim().min(1).max(60),
  slotPath: z.string().trim().min(1).max(80),
  itemId: z.string().trim().min(1).max(60).optional(),
  expectedRevision: z.number().int().nonnegative(),
  image: imageRefSchema.nullable(),
  publishNow: z.boolean().default(true),
}).strict();

const pageSeoAssignSchema = z.object({
  targetType: z.literal('page_seo'),
  pageSlug: pageSlugSchema,
  expectedRevision: z.number().int().nonnegative(),
  image: z.object({ mediaId: z.string().uuid() }).strict().nullable(),
  publishNow: z.boolean().default(true),
}).strict();

const cmsEntryAssignSchema = z.object({
  targetType: z.literal('cms_entry'),
  entryId: z.string().trim().min(1).max(120),
  field: z.enum(['image', 'shareImageId']).default('image'),
  expectedRevision: z.number().int().nonnegative(),
  image: imageRefSchema.nullable(),
  publishNow: z.boolean().default(true),
}).strict();

const offerAssignSchema = z.object({
  targetType: z.literal('offer'),
  offerId: z.string().trim().min(1).max(120),
  expectedRevision: z.number().int().nonnegative(),
  image: imageRefSchema.nullable(),
  publishNow: z.boolean().default(true),
}).strict();

export const assignMediaSlotSchema = z.discriminatedUnion('targetType', [
  pageSectionAssignSchema,
  pageSeoAssignSchema,
  cmsEntryAssignSchema,
  offerAssignSchema,
]);

export type AssignMediaSlotInput = z.infer<typeof assignMediaSlotSchema>;

export interface AssignMediaSlotResult {
  revision: number;
  publishedRevision: number | null;
  published: boolean;
}

const sectionFallbackDefaults: Record<string, unknown> = {
  'home.featured': homeFeaturedDefaults,
  'access-control.solutions': accessSolutionsDefaults,
  'access-control.cctv': accessCctvDefaults,
  'it-infrastructure.screens': infrastructureScreensDefaults,
};

function normaliseImageRef(image: ImageReference | null): ImageReference | null {
  if (!image) return null;
  const result: ImageReference = {
    mediaId: image.mediaId,
    decorative: image.decorative ?? false,
  };
  const alt = image.altOverride?.trim();
  if (alt) result.altOverride = alt;
  return result;
}

export async function assignMediaSlot(
  db: D1Database,
  appEnv: AppEnv | null,
  input: AssignMediaSlotInput,
  actor: string,
): Promise<AssignMediaSlotResult> {
  if (input.targetType === 'page_section') {
    const slot = findCoreMediaSlot(input.pageSlug, input.sectionKey, input.slotPath, input.itemId);
    if (!slot || slot.targetType !== 'page_section') {
      throw new ContentError('VALIDATION', 'Unknown or non-editable media slot');
    }
    const pageView = await getPageView(db, input.pageSlug);
    if (pageView.page.revision !== input.expectedRevision) {
      throw new ContentError('CONFLICT', 'This page changed; reload before updating the image');
    }
    const stored = pageView.sections.find((s) => s.sectionKey === input.sectionKey);
    const currentData = stored?.draftData ?? sectionFallbackDefaults[`${input.pageSlug}.${input.sectionKey}`];
    if (!currentData || typeof currentData !== 'object') {
      throw new ContentError('NOT_FOUND', 'Section data could not be loaded');
    }
    let updated: Record<string, unknown>;
    try {
      updated = writeSlotImage(currentData, slot, normaliseImageRef(input.image));
    } catch (error) {
      throw new ContentError('VALIDATION', error instanceof Error ? error.message : 'Unable to update image slot');
    }
    const saved = await saveSectionDraft(db, {
      slug: input.pageSlug,
      sectionKey: input.sectionKey,
      data: updated,
      expectedRevision: input.expectedRevision,
      actor,
    });
    if (input.publishNow) {
      const pub = await publishPage(db, { slug: input.pageSlug, expectedRevision: saved.revision, actor });
      if (appEnv) {
        await submitIndexNow(appEnv, db, [canonicalRoutes[input.pageSlug]], 'page.publish').catch(() => {});
      }
      return { revision: saved.revision, publishedRevision: pub.publishedRevision, published: true };
    }
    return { revision: saved.revision, publishedRevision: pageView.page.publishedRevision, published: false };
  }

  if (input.targetType === 'page_seo') {
    const pageView = await getPageView(db, input.pageSlug);
    if (pageView.page.revision !== input.expectedRevision) {
      throw new ContentError('CONFLICT', 'This page changed; reload before updating the share image');
    }
    const nextSeo = { ...(pageView.page.draftSeo as Record<string, unknown>) };
    if (input.image) nextSeo.shareImageId = input.image.mediaId;
    else delete nextSeo.shareImageId;
    const saved = await saveSeoDraft(db, {
      slug: input.pageSlug,
      data: nextSeo,
      expectedRevision: input.expectedRevision,
      actor,
    });
    if (input.publishNow) {
      const pub = await publishPage(db, { slug: input.pageSlug, expectedRevision: saved.revision, actor });
      if (appEnv) {
        await submitIndexNow(appEnv, db, [canonicalRoutes[input.pageSlug]], 'page.publish').catch(() => {});
      }
      return { revision: saved.revision, publishedRevision: pub.publishedRevision, published: true };
    }
    return { revision: saved.revision, publishedRevision: pageView.page.publishedRevision, published: false };
  }

  if (input.targetType === 'cms_entry') {
    const entry = await getAdminCmsEntry(db, input.entryId);
    if (entry.revision !== input.expectedRevision) {
      throw new ContentError('CONFLICT', 'This page changed; reload before updating the image');
    }
    const nextSeo = { ...(entry.draftSeo as Record<string, unknown>) };
    let nextData = entry.draftData;
    if (input.field === 'shareImageId') {
      if (input.image) nextSeo.shareImageId = input.image.mediaId;
      else delete nextSeo.shareImageId;
    } else {
      if (entry.entryType !== 'service' && entry.entryType !== 'guide') {
        throw new ContentError('VALIDATION', 'This entry type does not have a single hero image slot');
      }
      nextData = {
        ...(entry.draftData as Record<string, unknown>),
        image: normaliseImageRef(input.image),
      };
    }
    const saved = await saveCmsEntryDraft(db, {
      id: input.entryId,
      expectedRevision: input.expectedRevision,
      seo: nextSeo,
      data: nextData,
      parentPillar: entry.parentPillar,
      targetKeyword: entry.targetKeyword,
      secondaryKeywords: entry.secondaryKeywords,
      actor,
    });
    if (input.publishNow) {
      const pub = await publishCmsEntry(db, { id: input.entryId, expectedRevision: saved.revision, actor });
      if (appEnv) {
        await submitIndexNow(appEnv, db, [entryCanonicalPath(pub.entryType, pub.slug)], 'cms_entry.publish').catch(() => {});
      }
      return { revision: saved.revision, publishedRevision: pub.publishedRevision, published: true };
    }
    return { revision: saved.revision, publishedRevision: entry.publishedRevision, published: false };
  }

  const offer = await getOffer(db, input.offerId);
  if (offer.revision !== input.expectedRevision) {
    throw new ContentError('CONFLICT', 'This offer changed; reload before updating the image');
  }
  const nextOffer = {
    ...offer.draft,
    image: normaliseImageRef(input.image),
  };
  const saved = await saveOfferDraft(db, {
    id: input.offerId,
    slug: offer.slug,
    data: nextOffer,
    expectedRevision: input.expectedRevision,
    actor,
  });
  if (input.publishNow) {
    const pub = await publishOffer(db, { id: input.offerId, expectedRevision: saved.revision, actor });
    return { revision: saved.revision, publishedRevision: pub.publishedRevision, published: true };
  }
  return { revision: saved.revision, publishedRevision: offer.publishedRevision, published: false };
}
