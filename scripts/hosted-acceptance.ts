import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

interface CheckResult {
  category: string;
  name: string;
  passed: boolean;
  detail: string;
}

const PUBLIC_ROUTES = ['/', '/access-control', '/cloud-solutions', '/it-infrastructure', '/contact', '/privacy-policy'];
const PROTECTED_ROUTES = ['/admin', '/api/admin/offers', '/api/admin/enquiries'];

async function checkHttp(origin: string, mode: 'local' | 'staging' | 'production'): Promise<CheckResult[]> {
  const results: CheckResult[] = [];
  const base = origin.replace(/\/$/, '');

  for (const route of PUBLIC_ROUTES) {
    const res = await fetch(`${base}${route}`, { redirect: 'manual' });
    const body = await res.text();
    const ok = res.status === 200;
    results.push({ category: 'public', name: `GET ${route}`, passed: ok, detail: `status=${res.status}` });
    if (ok && route !== '/privacy-policy') {
      const hasCanonical = body.includes('<link rel="canonical"');
      const hasH1 = /<h1[\s>]/i.test(body);
      const hasNoindex = body.includes('noindex');
      const noindexOk = mode === 'staging' ? hasNoindex : mode === 'production' ? !hasNoindex : true;
      results.push({
        category: 'seo',
        name: `SEO ${route}`,
        passed: hasCanonical && hasH1 && noindexOk,
        detail: `canonical=${hasCanonical} h1=${hasH1} noindex=${hasNoindex}`,
      });
    }
    if (route === '/') {
      const csp = res.headers.get('content-security-policy');
      const nosniff = res.headers.get('x-content-type-options');
      const referrer = res.headers.get('referrer-policy');
      results.push({
        category: 'security',
        name: 'Headers /',
        passed: Boolean(csp) && nosniff === 'nosniff' && Boolean(referrer),
        detail: `csp=${Boolean(csp)} nosniff=${nosniff ?? 'none'} referrer=${referrer ?? 'none'}`,
      });
    }
  }

  const robots = await fetch(`${base}/robots.txt`);
  results.push({ category: 'seo', name: 'GET /robots.txt', passed: robots.status === 200, detail: `status=${robots.status}` });

  const sitemap = await fetch(`${base}/sitemap.xml`);
  results.push({ category: 'seo', name: 'GET /sitemap.xml', passed: sitemap.status === 200, detail: `status=${sitemap.status}` });

  const notFound = await fetch(`${base}/does-not-exist-acceptance-check`);
  results.push({ category: 'public', name: 'GET /404', passed: notFound.status === 404, detail: `status=${notFound.status}` });

  for (const route of PROTECTED_ROUTES) {
    const res = await fetch(`${base}${route}`, { redirect: 'manual' });
    const blocked = res.status === 401 || res.status === 403 || res.status === 302;
    results.push({ category: 'auth', name: `Unauth ${route}`, passed: blocked, detail: `status=${res.status}` });
  }

  return results;
}

async function queryDoh(name: string, type: string): Promise<string[]> {
  const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`;
  const res = await fetch(url, { headers: { Accept: 'application/dns-json' } });
  if (!res.ok) return [];
  const data = (await res.json()) as { Answer?: Array<{ data: string }> };
  return (data.Answer ?? []).map((a) => a.data);
}

async function checkEmailPreservation(): Promise<CheckResult[]> {
  const results: CheckResult[] = [];
  const checks: Array<{ name: string; type: string; expectSub: string }> = [
    { name: 'entitytechnologiesltd.co.uk', type: 'MX', expectSub: 'entitytechnologiesltd-co-uk.mail.protection.outlook.com' },
    { name: 'entitytechnologiesltd.co.uk', type: 'TXT', expectSub: 'include:spf.protection.outlook.com' },
    { name: 'entitytechnologiesltd.co.uk', type: 'TXT', expectSub: 'v=verifydomain MS=3968417' },
    { name: '_dmarc.entitytechnologiesltd.co.uk', type: 'TXT', expectSub: 'v=DMARC1' },
    { name: 'autodiscover.entitytechnologiesltd.co.uk', type: 'CNAME', expectSub: 'autodiscover.outlook.com' },
    { name: 'resend._domainkey.send.entitytechnologiesltd.co.uk', type: 'TXT', expectSub: 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQ' },
    { name: 'entitytechnologiesltd.com', type: 'MX', expectSub: 'entitytechnologiesltd-com.mail.protection.outlook.com' },
    { name: 'entitytechnologiesltd.com', type: 'TXT', expectSub: 'include:spf.protection.outlook.com' },
    { name: '_dmarc.entitytechnologiesltd.com', type: 'TXT', expectSub: 'v=DMARC1' },
    { name: 'autodiscover.entitytechnologiesltd.com', type: 'CNAME', expectSub: 'autodiscover.outlook.com' },
    { name: 'enterpriseenrollment.entitytechnologiesltd.com', type: 'CNAME', expectSub: 'manage.microsoft.com' },
    { name: 'enterpriseregistration.entitytechnologiesltd.com', type: 'CNAME', expectSub: 'enterpriseregistration.windows.net' },
  ];

  for (const c of checks) {
    const answers = await queryDoh(c.name, c.type);
    const passed = answers.some((a) => a.toLowerCase().includes(c.expectSub.toLowerCase()));
    results.push({
      category: 'dns-email',
      name: `${c.type} ${c.name}`,
      passed,
      detail: passed ? 'present' : `missing expected "${c.expectSub}"`,
    });
  }
  return results;
}

async function main() {
  const args = process.argv.slice(2);
  const originIdx = args.indexOf('--origin');
  const origin = originIdx !== -1 ? args[originIdx + 1] : null;
  const modeIdx = args.indexOf('--mode');
  const mode = (modeIdx !== -1 ? args[modeIdx + 1] : 'local') as 'local' | 'staging' | 'production';
  const dnsOnly = args.includes('--dns-only');

  const results: CheckResult[] = [];
  if (!dnsOnly && origin) {
    results.push(...(await checkHttp(origin, mode)));
  }
  results.push(...(await checkEmailPreservation()));

  let failures = 0;
  for (const r of results) {
    const mark = r.passed ? 'PASS' : 'FAIL';
    if (!r.passed) failures += 1;
    console.log(`[${mark}] (${r.category}) ${r.name} — ${r.detail}`);
  }
  console.log(`\nSummary: ${results.length - failures}/${results.length} checks passed.`);
  if (failures > 0) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main();
}
