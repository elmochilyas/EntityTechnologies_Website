import { validateCmsEntryData } from './schemas/cms-entries';
import { faqSchema, seoSchema } from './schemas/contracts';
import { COMPANY_ENTRY_SEED, CASE_STUDY_TEMPLATE_SEED, GUIDE_ENTRY_SEEDS } from './phase02-editorial';
import { CORE_PAGE_SEO_UPDATES, SERVICE_ENTRY_SEEDS, UPGRADED_FAQS, type Phase02EntrySeed } from './phase02-services';

export { CORE_PAGE_SEO_UPDATES, UPGRADED_FAQS };

export const ALL_PHASE02_ENTRIES: Phase02EntrySeed[] = [
  COMPANY_ENTRY_SEED,
  ...SERVICE_ENTRY_SEEDS,
  ...GUIDE_ENTRY_SEEDS,
  CASE_STUDY_TEMPLATE_SEED,
];

export function validateAllPhase02Content(): { ok: true; count: number } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  for (const core of CORE_PAGE_SEO_UPDATES) {
    const seoCheck = seoSchema.safeParse(core.seo);
    if (!seoCheck.success) errors.push(`core:${core.slug} SEO invalid: ${seoCheck.error.issues[0]?.message}`);
  }
  for (const [slug, faqData] of Object.entries(UPGRADED_FAQS)) {
    const faqCheck = faqSchema.safeParse(faqData);
    if (!faqCheck.success) {
      errors.push(`faq:${slug} invalid: ${faqCheck.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
    }
  }
  for (const entry of ALL_PHASE02_ENTRIES) {
    const seoCheck = seoSchema.safeParse(entry.seo);
    if (!seoCheck.success) errors.push(`${entry.entryType}:${entry.slug} SEO invalid: ${seoCheck.error.issues[0]?.message}`);
    const dataCheck = validateCmsEntryData(entry.entryType, entry.data);
    if (!dataCheck.success) {
      errors.push(`${entry.entryType}:${entry.slug} data invalid: ${dataCheck.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
    }
  }
  return errors.length ? { ok: false, errors } : { ok: true, count: ALL_PHASE02_ENTRIES.length };
}
