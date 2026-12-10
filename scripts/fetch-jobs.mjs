import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nationalSources = JSON.parse(await readFile(path.join(root, 'data/public-sources.json'), 'utf8'));
const provinces = JSON.parse(await readFile(path.join(root, 'data/province-sources.json'), 'utf8'));
const sources = [
  ...nationalSources,
  ...provinces.map((province) => ({
    id: `belediye-${province.plate}`,
    name: `${province.name} Belediyesi`,
    url: province.url,
    city: province.city,
    kind: 'municipality'
  }))
];
const outPath = path.join(root, 'public/jobs-feed.json');
const previous = JSON.parse(await readFile(outPath, 'utf8').catch(() => '{"jobs":[]}'));
const matchWords = /(?:personel|memur|işçi|zabıta|itfaiye|sözleşmeli|kpss|kamu|alım|istihdam).{0,90}(?:alım|ilan|başvuru|kadro|personel|memur|işçi|istihdam|kpss)|(?:personel|memur|işçi|zabıta|itfaiye)\s+(?:alım|istihdam|ilan)/iu;
const excludeWords = /(?:sonuç|yerleştirme sonucu|mülakat sonucu|sınav sonucu|ihale|satış|kiralama|staj başvuru|eğitim programı)/iu;
const pageHints = /(?:duyuru|ilan|personel|insan.?kaynak|kariyer|istihdam|haber)/iu;
const officialHost = (hostname) => /(?:^|\.)(?:gov\.tr|bel\.tr)$/iu.test(hostname)
  || /(?:^|\.)ibb\.istanbul$/iu.test(hostname);
const decode = (value) => value
  .replace(/&nbsp;|&#160;/giu, ' ')
  .replace(/&amp;/giu, '&')
  .replace(/&quot;/giu, '"')
  .replace(/&#39;|&apos;/giu, "'")
  .replace(/&lt;/giu, '<')
  .replace(/&gt;/giu, '>')
  .replace(/&#(\d+);/gu, (_, number) => String.fromCodePoint(Number(number)))
  .replace(/&#x([\da-f]+);/giu, (_, number) => String.fromCodePoint(parseInt(number, 16)));
const text = (value) => decode(value
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu, ' ')
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/giu, ' ')
  .replace(/<[^>]+>/gu, ' ')
  .replace(/\s+/gu, ' ')).trim();

function canonical(href, base) {
  try {
    const url = new URL(decode(href.trim()), base);
    if (url.protocol !== 'https:' || !officialHost(url.hostname)) return null;
    url.hash = '';
    return url.toString();
  } catch {
    return null;
  }
}

function sourceLinks(document, baseUrl) {
  const results = [];
  const anchors = [...document.matchAll(/<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a>/giu)];
  for (const match of anchors) {
    const title = text(match[5]);
    const url = canonical(match[3], baseUrl);
    if (!url || title.length < 10 || title.length > 320) continue;
    const combined = `${title} ${new URL(url).pathname}`;
    if (!matchWords.test(combined) || excludeWords.test(combined)) continue;
    results.push({ title, url });
  }

  // Public RSS/Atom feeds often provide better notice titles than the homepage.
  const items = [...document.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/giu)];
  for (const [, , body] of items) {
    const titleMatch = body.match(/<title\b[^>]*>([\s\S]*?)<\/title>/iu);
    const linkMatch = body.match(/<link\b[^>]*href\s*=\s*(["'])(.*?)\1[^>]*\/?\s*>/iu)
      || body.match(/<link\b[^>]*>([\s\S]*?)<\/link>/iu);
    if (!titleMatch || !linkMatch) continue;
    const title = text(titleMatch[1]);
    const href = linkMatch[2] ?? text(linkMatch[1]);
    const url = canonical(href, baseUrl);
    const combined = `${title} ${url ? new URL(url).pathname : ''}`;
    if (url && matchWords.test(combined) && !excludeWords.test(combined)) results.push({ title, url });
  }
  return results;
}

function discoveredPages(document, baseUrl, source) {
  const base = new URL(baseUrl);
  const candidates = new Set();
  const linkTags = [...document.matchAll(/<link\b[^>]*>/giu)].map(([tag]) => tag);
  for (const tag of linkTags) {
    if (!/(?:rss|atom|xml)/iu.test(tag)) continue;
    const href = tag.match(/\bhref\s*=\s*(["'])(.*?)\1/iu)?.[2];
    const url = href && canonical(href, baseUrl);
    if (url && new URL(url).hostname === base.hostname) candidates.add(url);
  }

  const anchors = [...document.matchAll(/<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a>/giu)];
  for (const match of anchors) {
    const href = match[3];
    const label = text(match[5]);
    const url = canonical(href, baseUrl);
    if (!url || new URL(url).hostname !== base.hostname) continue;
    if (pageHints.test(`${label} ${new URL(url).pathname}`)) candidates.add(url);
    if (candidates.size >= 6) break;
  }

  if (source.kind === 'municipality') {
    for (const pathname of ['/duyurular', '/duyuru', '/personel']) {
      candidates.add(new URL(pathname, base.origin).toString());
    }
  }
  return [...candidates].filter((url) => url !== baseUrl).slice(0, source.kind === 'municipality' ? 5 : 4);
}

async function fetchDocument(url) {
  const response = await fetch(url, {
    headers: {
      'user-agent': 'IsPusulamPublicNoticeMonitor/2.0 (public official notice links; low-frequency)',
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5'
    },
    signal: AbortSignal.timeout(12000),
    redirect: 'follow'
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const contentType = response.headers.get('content-type') || '';
  if (!/(?:html|xml|rss|atom)/iu.test(contentType)) throw new Error(`Atlanan içerik türü: ${contentType || 'bilinmiyor'}`);
  return { url: response.url || url, body: (await response.text()).slice(0, 3_000_000) };
}

async function scanSource(source) {
  const startedAt = new Date().toISOString();
  const pageErrors = [];
  const discovered = new Map();
  let pagesFetched = 0;
  try {
    const firstPage = await fetchDocument(source.url);
    pagesFetched++;
    for (const item of sourceLinks(firstPage.body, firstPage.url)) discovered.set(item.url, item);

    const pages = discoveredPages(firstPage.body, firstPage.url, source);
    for (const pageUrl of pages) {
      try {
        const page = await fetchDocument(pageUrl);
        pagesFetched++;
        for (const item of sourceLinks(page.body, page.url)) discovered.set(item.url, item);
      } catch (error) {
        pageErrors.push({ url: pageUrl, message: String(error?.message || error).slice(0, 120) });
      }
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    return {
      ok: true,
      source,
      startedAt,
      pagesFetched,
      linksFound: [...discovered.values()],
      pageErrors
    };
  } catch (error) {
    return {
      ok: false,
      source,
      startedAt,
      pagesFetched,
      linksFound: [...discovered.values()],
      error: String(error?.message || error).slice(0, 180),
      pageErrors
    };
  }
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      results[index] = await worker(items[index]);
      // Spread requests over time; each source is still limited to one worker.
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }));
  return results;
}

const now = new Date();
const retained = new Map((previous.jobs || []).map((job) => [job.officialUrl, job]));
const results = await mapLimit(sources, 6, scanSource);
const sourceErrors = [];
for (const result of results) {
  const source = result.source;
  if (!result.ok) sourceErrors.push({ source: source.name, url: source.url, message: result.error });
  for (const link of result.linksFound) {
    const existing = retained.get(link.url);
    const id = createHash('sha256').update(link.url).digest('hex').slice(0, 24);
    retained.set(link.url, {
      id,
      title: link.title,
      institution: source.name,
      city: source.city || 'Türkiye Geneli',
      educationField: existing?.educationField || 'İlanda belirtilen şartları kontrol edin',
      kpssRequirement: existing?.kpssRequirement || 'Resmî duyurudan kontrol edin',
      kpssMinScore: existing?.kpssMinScore ?? null,
      certificatesRequired: existing?.certificatesRequired || 'Resmî duyurudan kontrol edin',
      driverLicense: existing?.driverLicense || 'Resmî duyurudan kontrol edin',
      deadline: existing?.deadline || null,
      sourceName: source.name,
      officialUrl: link.url,
      recordType: 'official-announcement',
      createdAt: existing?.createdAt || now.toISOString(),
      lastSeenAt: now.toISOString()
    });
  }
}

// Keep recently observed links as a short-lived archive; do not list ancient
// links forever when a source later removes them from its active notices page.
const retentionLimit = now.getTime() - 90 * 24 * 60 * 60 * 1000;
const jobs = [...retained.values()]
  .filter((job) => Date.parse(job.lastSeenAt || job.createdAt || '') >= retentionLimit)
  .sort((a, b) => (b.lastSeenAt || b.createdAt || '').localeCompare(a.lastSeenAt || a.createdAt || ''))
  .slice(0, 1000);
const sourceResults = results.map((result) => ({
  id: result.source.id,
  name: result.source.name,
  url: result.source.url,
  city: result.source.city || 'Türkiye Geneli',
  ok: result.ok,
  pagesFetched: result.pagesFetched,
  linksFound: result.linksFound.length,
  pageErrors: result.pageErrors,
  error: result.error || null,
  checkedAt: now.toISOString()
}));
const scannedSources = results.filter((result) => result.ok).length;
const feed = {
  updatedAt: now.toISOString(),
  scannedSources,
  sourceCount: sources.length,
  sourceErrors,
  sourceResults,
  jobs
};
await writeFile(outPath, `${JSON.stringify(feed, null, 2)}\n`);
console.log(`Resmî kaynak kontrolü: ${scannedSources}/${sources.length}; duyuru bağlantısı: ${jobs.length}; erişilemeyen kaynak: ${sourceErrors.length}`);
for (const error of sourceErrors) console.log(`Kaynak erişilemedi: ${error.source} (${error.message})`);
