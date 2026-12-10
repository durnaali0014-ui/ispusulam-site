import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sources = JSON.parse(await readFile(path.join(root, 'data/public-sources.json'), 'utf8'));
const outPath = path.join(root, 'public/jobs-feed.json');
const previous = JSON.parse(await readFile(outPath, 'utf8').catch(() => '{"jobs":[]}'));
const matchWords = /personel\s+(?:alım|istihdam)|memur\s+alım|işçi\s+alım|sözleşmeli\s+personel|kamu\s+personel|kpss.{0,35}alım|alım\s+ilanı/iu;
const excludeWords = /sonuç|yerleştirme sonuç|ihale|satış|kiralama|staj başvuru|eğitim programı/iu;
const decode = (s) => s.replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const text = (s) => decode(s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();

function canonical(href, base) {
  try {
    const u = new URL(decode(href.trim()), base);
    if (u.protocol !== 'https:' || !/(^|\.)(gov\.tr|bel\.tr)$/.test(u.hostname)) return null;
    u.hash = '';
    return u.toString();
  } catch { return null; }
}

async function fetchSource(source) {
  const response = await fetch(source.url, {
    headers: { 'user-agent': 'IsPusulamPublicNoticeMonitor/1.0 (public-announcement-links; low-frequency)' },
    signal: AbortSignal.timeout(20000),
    redirect: 'follow'
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = (await response.text()).slice(0, 4_000_000);
  const anchors = [...html.matchAll(/<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a>/giu)];
  const found = [];
  for (const m of anchors) {
    const title = text(m[5]);
    const url = canonical(m[3], response.url || source.url);
    if (!url || title.length < 12 || title.length > 240 || !matchWords.test(title) || excludeWords.test(title)) continue;
    found.push({ title, url });
  }
  return found;
}

const retained = new Map((previous.jobs || []).map((job) => [job.officialUrl, job]));
const sourceErrors = [];
let scannedSources = 0;
for (const source of sources) {
  try {
    const links = await fetchSource(source);
    scannedSources++;
    for (const link of links) {
      const id = createHash('sha256').update(link.url).digest('hex').slice(0, 24);
      retained.set(link.url, {
        id,
        title: link.title,
        institution: source.name,
        city: source.city,
        educationField: 'İlanda belirtilen şartları kontrol edin',
        kpssRequirement: 'Resmî duyurudan kontrol edin',
        kpssMinScore: null,
        certificatesRequired: 'Resmî duyurudan kontrol edin',
        driverLicense: 'Resmî duyurudan kontrol edin',
        deadline: null,
        sourceName: source.name,
        officialUrl: link.url,
        recordType: 'official-announcement',
        createdAt: retained.get(link.url)?.createdAt || new Date().toISOString()
      });
    }
  } catch (error) {
    sourceErrors.push({ source: source.name, message: String(error?.message || error).slice(0, 180) });
  }
  await new Promise((resolve) => setTimeout(resolve, 1200));
}

const feed = {
  updatedAt: new Date().toISOString(),
  scannedSources,
  sourceCount: sources.length,
  sourceErrors,
  jobs: [...retained.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 500)
};
await writeFile(outPath, `${JSON.stringify(feed, null, 2)}\n`);
console.log(`Kontrol edilen kaynak: ${scannedSources}/${sources.length}; yeni/izlenen duyuru: ${feed.jobs.length}; hatalı kaynak: ${sourceErrors.length}`);
for (const error of sourceErrors) console.log(`Kaynak erişilemedi: ${error.source} (${error.message})`);
