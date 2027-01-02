import { entryCanonicalPath } from '../../content/schemas/cms-entries';
import { getAdminPages } from '../admin/repository';
import { listAdminCmsEntries } from '../cms/entries-repository';
import { canonicalRoutes } from '../seo';
import { listMedia } from '../media/repository';

export interface SeoHealthIssue {
  severity: 'error' | 'warning';
  code: string;
  path: string;
  message: string;
}

export interface SeoHealthReport {
  checkedPages: number;
  issues: SeoHealthIssue[];
  keywordOwnership: Array<{ keyword: string; paths: string[] }>;
}

const VALID_STATIC_PATHS = new Set([
  '/',
  '/access-control',
  '/cloud-solutions',
  '/it-infrastructure',
  '/education',
  '/contact',
  '/privacy-policy',
  '/about',
  '/insights',
  '/case-studies',
]);

function collectInternalHrefs(value: unknown, out: Set<string>) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    value.forEach((v) => collectInternalHrefs(v, out));
    return;
  }
  for (const [k, v] of Object.entries(value)) {
    if (k === 'href' && typeof v === 'string' && v.startsWith('/') && !v.startsWith('//')) {
      const clean = (v.split('?')[0]?.split('#')[0] ?? '/').replace(/\/+$/, '') || '/';
      out.add(clean);
    } else {
      collectInternalHrefs(v, out);
    }
  }
}

export async function runSeoHealthCheck(db: D1Database): Promise<SeoHealthReport> {
  const [corePages, entries, mediaResult] = await Promise.all([
    getAdminPages(db),
    listAdminCmsEntries(db),
    listMedia(db, { pageSize: 100 }).catch(() => ({ items: [] })),
  ]);

  const validPaths = new Set(VALID_STATIC_PATHS);
  const allDocs: Array<{
    path: string;
    title: string;
    description: string;
    indexable: boolean;
    targetKeyword: string | null;
    rawContent: unknown;
    status: string;
  }> = [];

  for (const p of corePages) {
    const path = canonicalRoutes[p.page.slug];
    validPaths.add(path);
    const seo = p.page.publishedRevision > 0 ? p.page.publishedSeo : p.page.draftSeo;
    allDocs.push({
      path,
      title: seo.title,
      description: seo.description,
      indexable: seo.indexable,
      targetKeyword: p.page.targetKeyword ?? null,
      rawContent: p.sections.map((s) => s.publishedData),
      status: p.page.publishedRevision > 0 ? 'published' : 'draft',
    });
  }

  for (const entry of entries) {
    if (entry.status === 'archived') continue;
    const path = entryCanonicalPath(entry.entryType, entry.slug);
    if (entry.status === 'published') validPaths.add(path);
    const seo = entry.status === 'published' && entry.publishedSeo ? entry.publishedSeo : entry.draftSeo;
    allDocs.push({
      path,
      title: seo.title,
      description: seo.description,
      indexable: seo.indexable,
      targetKeyword: entry.targetKeyword,
      rawContent: entry.status === 'published' && entry.publishedData ? entry.publishedData : entry.draftData,
      status: entry.status,
    });
  }

  const issues: SeoHealthIssue[] = [];
  const titleMap = new Map<string, string[]>();
  const descMap = new Map<string, string[]>();
  const kwMap = new Map<string, string[]>();

  for (const doc of allDocs) {
    const t = doc.title.trim();
    const d = doc.description.trim();

    if (!t) issues.push({ severity: 'error', code: 'MISSING_TITLE', path: doc.path, message: 'Missing SEO title.' });
    else if (t.length > 65) issues.push({ severity: 'warning', code: 'LONG_TITLE', path: doc.path, message: `SEO title is ${t.length} characters (recommended <= 60–65).` });
    else if (t.length < 25) issues.push({ severity: 'warning', code: 'SHORT_TITLE', path: doc.path, message: `SEO title is only ${t.length} characters.` });

    if (!d) issues.push({ severity: 'error', code: 'MISSING_DESC', path: doc.path, message: 'Missing meta description.' });
    else if (d.length > 165) issues.push({ severity: 'warning', code: 'LONG_DESC', path: doc.path, message: `Meta description is ${d.length} characters (recommended <= 160).` });
    else if (d.length < 90) issues.push({ severity: 'warning', code: 'SHORT_DESC', path: doc.path, message: `Meta description is only ${d.length} characters.` });

    if (doc.status === 'published' && !doc.indexable) {
      issues.push({ severity: 'warning', code: 'NOINDEX_PUBLISHED', path: doc.path, message: 'Published page is currently marked non-indexable.' });
    }

    if (doc.status === 'published') {
      const tk = t.toLowerCase();
      titleMap.set(tk, [...(titleMap.get(tk) ?? []), doc.path]);
      const dk = d.toLowerCase();
      descMap.set(dk, [...(descMap.get(dk) ?? []), doc.path]);
      if (doc.targetKeyword?.trim()) {
        const kw = doc.targetKeyword.trim().toLowerCase();
        kwMap.set(kw, [...(kwMap.get(kw) ?? []), doc.path]);
      }

      const hrefs = new Set<string>();
      collectInternalHrefs(doc.rawContent, hrefs);
      for (const href of hrefs) {
        if (!validPaths.has(href)) {
          issues.push({ severity: 'error', code: 'BROKEN_INTERNAL_LINK', path: doc.path, message: `Links to unpublished or unknown internal path "${href}".` });
        }
      }
    }
  }

  for (const [, paths] of titleMap) {
    if (paths.length > 1) {
      issues.push({ severity: 'error', code: 'DUPLICATE_TITLE', path: paths.join(', '), message: `Duplicate SEO title shared across ${paths.length} published pages.` });
    }
  }
  for (const [, paths] of descMap) {
    if (paths.length > 1) {
      issues.push({ severity: 'warning', code: 'DUPLICATE_DESC', path: paths.join(', '), message: `Duplicate meta description shared across ${paths.length} published pages.` });
    }
  }

  const keywordOwnership: Array<{ keyword: string; paths: string[] }> = [];
  for (const [keyword, paths] of kwMap) {
    keywordOwnership.push({ keyword, paths });
    if (paths.length > 1) {
      issues.push({ severity: 'warning', code: 'KEYWORD_CANNIBALISATION', path: paths.join(', '), message: `Target keyword "${keyword}" is assigned to multiple published pages.` });
    }
  }

  for (const media of mediaResult.items) {
    if (!media.archivedAt && !media.altText?.trim()) {
      issues.push({ severity: 'warning', code: 'MISSING_ALT', path: `/media/${media.id}`, message: `Media asset ${media.id} is missing alternative text.` });
    }
  }

  return {
    checkedPages: allDocs.length,
    issues,
    keywordOwnership: keywordOwnership.sort((a, b) => a.keyword.localeCompare(b.keyword)),
  };
}
