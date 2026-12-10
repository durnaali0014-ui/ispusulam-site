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
    fallbackUrls: province.fallbackUrls || [],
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
const trustedAggregatorHost = (hostname) => /(?:^|\.)memurjet\.com$/iu.test(hostname)
  || /(?:^|\.)kadroatlasi\.com\.tr$/iu.test(hostname);
const allowedSourceHost = (hostname, source) => officialHost(hostname)
  || (source?.kind === 'aggregator' && trustedAggregatorHost(hostname));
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

function canonical(href, base, source) {
  try {
    const url = new URL(decode(href.trim()), base);
    if (url.protocol !== 'https:' || !allowedSourceHost(url.hostname, source)) return null;
    url.hash = '';
    return url.toString();
  } catch {
    return null;
  }
}

function sourceLinks(document, baseUrl, source) {
  const results = [];
  const anchors = [...document.matchAll(/<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a>/giu)];
  for (const match of anchors) {
    const title = text(match[5]);
    const url = canonical(match[3], baseUrl, source);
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
    const url = canonical(href, baseUrl, source);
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
    const url = href && canonical(href, baseUrl, source);
    if (url && new URL(url).hostname === base.hostname) candidates.add(url);
  }

  const anchors = [...document.matchAll(/<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a>/giu)];
  for (const match of anchors) {
    const href = match[3];
    const label = text(match[5]);
    const url = canonical(href, baseUrl, source);
    if (!url || new URL(url).hostname !== base.hostname) continue;
    if (/\.(?:pdf|jpe?g|png|gif|webp|svg|docx?|xlsx?|xls|zip)(?:$|[?#])/iu.test(new URL(url).pathname)) continue;
    if (pageHints.test(`${label} ${new URL(url).pathname}`)) candidates.add(url);
    if (candidates.size >= 6) break;
  }

  return [...candidates].filter((url) => url !== baseUrl).slice(0, source.kind === 'municipality' ? 5 : 4);
}

async function fetchDocument(url, source) {
  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          'user-agent': 'IsPusulamPublicNoticeMonitor/2.0 (public official notice links; low-frequency)',
          accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5'
        },
        signal: AbortSignal.timeout(20000),
        redirect: 'follow'
      });
      if (!response.ok) {
        const error = new Error(`HTTP ${response.status}`);
        error.status = response.status;
        throw error;
      }
      if (!allowedSourceHost(new URL(response.url || url).hostname, source)) throw new Error('İlan sayfası izin verilen kaynak alanı dışına yönlendi; analiz atlandı.');
      const contentType = response.headers.get('content-type') || '';
      if (!/(?:html|xml|rss|atom)/iu.test(contentType)) throw new Error(`Atlanan içerik türü: ${contentType || 'bilinmiyor'}`);
      return { url: response.url || url, body: (await response.text()).slice(0, 3_000_000) };
    } catch (error) {
      lastError = error;
      const status = error?.status;
      const retryable = !status || [408, 425, 429].includes(status) || status >= 500;
      if (attempt === 0 && retryable) await new Promise((resolve) => setTimeout(resolve, 800));
      else throw error;
    }
  }
  throw lastError;
}

const generalEducation = 'Genel Lise / Tüm Ortaöğretim Alanları';
const educationAliases = [
  [generalEducation, ['herhangi bir lise', 'lise ve dengi', 'ortaöğretim mezunu', 'tüm ortaöğretim alanları', 'herhangi bir ortaöğretim', 'herhangi bir ortaöğretim programı']],
  ['Bilişim Teknolojileri', ['bilişim teknolojileri', 'bilgisayar alanı', 'bilgisayar programcılığı']],
  ['Elektrik-Elektronik Teknolojisi', ['elektrik-elektronik', 'elektrik elektronik', 'elektrik teknolojisi']],
  ['Metal Teknolojisi', ['metal teknolojisi', 'metal işleri']],
  ['Makine ve Tasarım Teknolojisi', ['makine teknolojisi', 'makine ve tasarım', 'makine bölümü']],
  ['Motorlu Araçlar Teknolojisi', ['motorlu araçlar teknolojisi', 'motor bölümü', 'otomotiv teknolojisi']],
  ['İnşaat Teknolojisi', ['inşaat teknolojisi', 'yapı bölümü']],
  ['Muhasebe ve Finansman', ['muhasebe ve finansman', 'muhasebe bölümü']],
  ['Büro Yönetimi ve Yönetici Asistanlığı', ['büro yönetimi', 'yönetici asistanlığı']],
  ['Sağlık Hizmetleri / Hemşirelik Yardımcılığı', ['sağlık hizmetleri', 'hemşire yardımcılığı', 'hemşirelik yardımcılığı']],
  ['Adalet', ['adalet alanı', 'adalet bölümü']],
  ['İtfaiyecilik ve Yangın Güvenliği', ['itfaiyecilik', 'yangın güvenliği']],
  ['Gıda Teknolojisi', ['gıda teknolojisi', 'gıda bölümü']],
  ['Konaklama ve Seyahat Hizmetleri', ['konaklama ve seyahat', 'konaklama hizmetleri']],
  ['Diğer Mesleki ve Teknik Alanlar', ['mesleki ve teknik alan']]
];
const licenseClasses = ['CE', 'DE', 'BE', 'C1', 'D1', 'A1', 'A2', 'B1', 'M', 'A', 'B', 'C', 'D', 'F', 'G'];
const foldTR = (value) => value.toLocaleLowerCase('tr-TR').replaceAll('ı', 'i').normalize('NFD').replace(/\p{Diacritic}/gu, '');

function noticeLines(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/iu)?.[1]
    || html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/iu)?.[1]
    || html;
  const visible = main
    .replace(/<!--[\s\S]*?-->/gu, ' ')
    .replace(/<(script|style|noscript|svg|iframe|nav|footer)\b[^>]*>[\s\S]*?<\/\1>/giu, ' ')
    .replace(/<br\b[^>]*>|<\/(?:p|li|tr|td|th|h[1-6]|section|article|div|blockquote)>/giu, '\n')
    .replace(/<[^>]+>/gu, ' ');
  return decode(visible).split(/\n|(?<=[.!?])\s+/u)
    .map((line) => line.replace(/\s+/gu, ' ').trim())
    .filter((line) => line.length >= 8 && line.length <= 600)
    .slice(0, 3000);
}

function uniqueEvidence(lines, pattern, limit = 2) {
  return [...new Set(lines.filter((line) => pattern.test(line)).map((line) => line.slice(0, 280)))].slice(0, limit);
}

function contextEvidence(lines, pattern, limit = 8) {
  const contexts = [];
  for (let index = 0; index < lines.length; index += 1) {
    if (!pattern.test(lines[index])) continue;
    contexts.push([lines[index - 1], lines[index], lines[index + 1]].filter(Boolean).join(' ').slice(0, 280));
  }
  return [...new Set(contexts)].slice(0, limit);
}

function isPlaceholder(value) {
  return !value || /kontrol edin|belirtilen şart|resm[iî] duyurudan|metinden çıkarılamadı/iu.test(String(value));
}

function parseNoticeRequirements(html, analyzedAt) {
  const lines = noticeLines(html);
  const textLength = lines.join(' ').length;
  const educationContext = /mezun|öğrenim|eğitim|diploma|bölüm|programı?/iu;
  const educationLines = contextEvidence(lines, educationContext, 16);
  const educationText = foldTR(educationLines.join(' '));
  const educationFields = educationAliases
    .filter(([, aliases]) => aliases.some((alias) => educationText.includes(foldTR(alias))))
    .map(([label]) => label);
  if (!educationFields.length && /(?:lise|ortaöğretim).{0,50}(?:mezun|mezuniyet)|(?:mezun|mezuniyet).{0,50}(?:lise|ortaöğretim)/iu.test(educationText)
    && !/meslek lisesi|teknik lise/iu.test(educationText)) {
    educationFields.push(generalEducation);
  }
  const education = educationFields.length
    ? {
      status: 'required',
      fields: educationFields,
      evidence: educationLines.filter((line) => educationAliases.some(([label, aliases]) => educationFields.includes(label) && aliases.some((alias) => foldTR(line).includes(foldTR(alias))))).slice(0, 2)
        .concat(educationLines.filter((line) => /(?:lise|ortaogretim).{0,50}(?:mezun|mezuniyet)|(?:mezun|mezuniyet).{0,50}(?:lise|ortaogretim)/iu.test(foldTR(line))).slice(0, 2)).slice(0, 2)
    }
    : { status: 'not_found', fields: [], evidence: educationLines.slice(0, 2) };

  const licenseLines = contextEvidence(lines, /ehliyet|sürücü belgesi|sürücü sertifikası/iu, 10);
  const foundLicenses = new Set();
  for (const line of licenseLines) {
    for (const match of line.matchAll(/(?:^|[^\p{L}\p{N}])(CE|DE|BE|C1|D1|A1|A2|B1|M|A|B|C|D|F|G)(?=$|[^\p{L}\p{N}])/giu)) {
      foundLicenses.add(match[1].toUpperCase());
    }
  }
  const licensePreferred = licenseLines.some((line) => /tercih(?:en| sebebi| edilir)/iu.test(line));
  const driverLicense = foundLicenses.size
    ? { status: licensePreferred ? 'preferred' : 'required', classes: licenseClasses.filter((item) => foundLicenses.has(item)), evidence: licenseLines.slice(0, 2) }
    : { status: 'not_found', classes: [], evidence: licenseLines.slice(0, 2) };

  const kpssLines = contextEvidence(lines, /kpss/iu, 10);
  const kpssText = kpssLines.join(' ');
  const noKpss = /kpss.{0,60}(?:aranmaz|aranmayacak|istenmez|şartı yok|şartı bulunmamakta|talep edilmez)|(?:aranmaz|aranmayacak|istenmez|şartı yok).{0,60}kpss/iu.test(kpssText);
  const scoreContext = kpssText.match(/.{0,100}kpss.{0,180}/iu)?.[0] || kpssText;
  const scoreMatch = scoreContext.match(/(?:P\s*\d{2,3}\s*[≥>=]\s*|(?:en\s+az|taban\s+puan(?:ı)?\s*[:\-]?)\s*)(\d{2,3}(?:[.,]\d+)?)/iu)
    || scoreContext.match(/(\d{2,3}(?:[.,]\d+)?)\s*(?:puan\s*)?(?:ve\s+(?:üzeri|üstü)|şartı|puanı\s+istenir)/iu);
  const scoreTypes = [...new Set([...kpssText.matchAll(/\bP\s*\d{2,3}\b/giu)].map(([type]) => type.replace(/\s+/gu, '').toUpperCase()))];
  const scoreType = scoreTypes.join(' / ');
  const minScoresByType = Object.fromEntries([...kpssText.matchAll(/\b(P\s*\d{2,3})\s*[≥>=]\s*(\d{2,3}(?:[.,]\d+)?)/giu)]
    .map(([, type, score]) => [type.replace(/\s+/gu, '').toUpperCase(), Number(score.replace(',', '.'))]));
  const kpss = noKpss
    ? { status: 'not_required', requirement: 'KPSS şartı aranmadığı belirtilmiş', minScore: null, evidence: kpssLines.slice(0, 2) }
    : kpssLines.length
      ? { status: 'required', requirement: `KPSS${scoreType ? ` ${scoreType}` : ''}`, minScore: scoreTypes.length <= 1 && scoreMatch ? Number(scoreMatch[1].replace(',', '.')) : null, minScoresByType, evidence: kpssLines.slice(0, 2) }
      : { status: 'not_found', requirement: '', minScore: null, evidence: [] };

  const certificatePattern = /sertifika|belge|mesleki yeterlilik|operatörlük|ustalık|src\s*\d|özel güvenlik kimlik/iu;
  const certificateLines = contextEvidence(lines, certificatePattern, 32);
  const certificateRequiredLines = certificateLines.filter((line) => /zorunlu|gerekli|sahip ol|aranır|aranmaktadır|belgelendiril|ibraz|geçerlili|en az \d+ ay/iu.test(line));
  const certificates = certificateRequiredLines.length
    ? { status: 'required', items: certificateRequiredLines.slice(0, 8), evidence: certificateRequiredLines.slice(0, 2) }
    : certificateLines.length
      ? { status: 'mentioned', items: certificateLines.slice(0, 8), evidence: certificateLines.slice(0, 2) }
      : { status: 'not_found', items: [], evidence: [] };

  const additionalRequirements = uniqueEvidence(lines, /(?:\b\d{2,3}\s*yaş|yaşından|yaşını|tecrübe|deneyim|askerlik|adli sicil|sağlık raporu|vardiyalı|gece çalış)/iu, 8);
  return {
    version: 2,
    status: 'read',
    analyzedAt,
    textLength,
    education,
    kpss,
    driverLicense,
    certificates,
    additionalRequirements
  };
}

function recentGazetteNoticeUrls(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(now).map(({ type, value }) => [type, value]));
  const firstDay = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
  return Array.from({ length: 7 }, (_, offset) => {
    const day = new Date(firstDay);
    day.setUTCDate(day.getUTCDate() - offset);
    const year = day.getUTCFullYear();
    const month = String(day.getUTCMonth() + 1).padStart(2, '0');
    const date = `${year}${month}${String(day.getUTCDate()).padStart(2, '0')}`;
    return `https://www.resmigazete.gov.tr/ilanlar/eskiilanlar/${year}/${month}/${date}-4.htm`;
  });
}

async function scanSource(source) {
  const startedAt = new Date().toISOString();
  const pageErrors = [];
  const discovered = new Map();
  let pagesFetched = 0;
  try {
    const gazetteArchiveUrls = source.id === 'resmi-gazete-ilanlar' ? recentGazetteNoticeUrls() : [];
    const sourceUrls = [...new Set([source.url, ...gazetteArchiveUrls, ...(source.fallbackUrls || [])])];
    let firstPage;
    let checkedUrl = source.url;
    const accessFailures = [];
    for (const candidateUrl of sourceUrls) {
      try {
        firstPage = await fetchDocument(candidateUrl, source);
        checkedUrl = candidateUrl;
        break;
      } catch (error) {
        accessFailures.push(`${candidateUrl}: ${String(error?.message || error).slice(0, 100)}`);
      }
    }
    if (!firstPage) throw new Error(`Resmî adresler açılamadı: ${accessFailures.join(' | ')}`);
    pagesFetched++;
    for (const item of sourceLinks(firstPage.body, firstPage.url, source)) discovered.set(item.url, item);

    const pages = discoveredPages(firstPage.body, firstPage.url, source);
    for (const pageUrl of pages) {
      try {
        const page = await fetchDocument(pageUrl, source);
        pagesFetched++;
        for (const item of sourceLinks(page.body, page.url, source)) discovered.set(item.url, item);
      } catch (error) {
        pageErrors.push({ url: pageUrl, message: String(error?.message || error).slice(0, 120) });
      }
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    return {
      ok: true,
      source,
      checkedUrl,
      fallbackUsed: checkedUrl !== source.url,
      startedAt,
      pagesFetched,
      linksFound: [...discovered.values()],
      pageErrors
    };
  } catch (error) {
    return {
      ok: false,
      source,
      checkedUrl: source.url,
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
function validSecondaryListing(job) {
  if (job.recordType !== 'third-party-listing') return true;
  try {
    const url = new URL(job.sourceUrl || job.officialUrl);
    if (/memurjet\.com$/iu.test(url.hostname)) return /^\/is-ilanlari\/(?!$)/iu.test(url.pathname) && !/(?:detayli-arama|arama|filtre|kategori)/iu.test(url.pathname);
    if (/kadroatlasi\.com\.tr$/iu.test(url.hostname)) return /^\/ilan\//iu.test(url.pathname) && url.pathname !== '/ilan/kategori/belediye';
    return true;
  } catch {
    return false;
  }
}
const retained = new Map((previous.jobs || []).filter(validSecondaryListing).map((job) => [job.sourceUrl || job.officialUrl, job]));
const results = await mapLimit(sources, 6, scanSource);
function sourcePageTitle(document, fallback) {
  const heading = document.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/iu)?.[1];
  return heading ? text(heading).slice(0, 240) : fallback;
}
function officialApplicationUrl(document, baseUrl) {
  const anchors = [...document.matchAll(/<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a>/giu)];
  for (const match of anchors) {
    const url = canonical(match[3], baseUrl);
    const label = text(match[5]);
    if (url && officialHost(new URL(url).hostname) && /başvur|başvuru|kurum|ilan|kariyer/iu.test(`${label} ${new URL(url).pathname}`)) return url;
  }
  return '';
}
const secondaryLinks = [...new Map(results
  .filter((result) => result.source.kind === 'aggregator' && result.ok)
  .flatMap((result) => result.linksFound
    .filter((link) => {
      const pathname = new URL(link.url).pathname;
      if (result.source.id === 'memurjet-is-ilanlari') return pathname.startsWith('/is-ilanlari/') && !/(?:detayli-arama|arama|filtre|kategori)/iu.test(pathname);
      if (result.source.id === 'kadroatlasi-belediye-ilanlari') return pathname.startsWith('/ilan/') && pathname !== '/ilan/kategori/belediye';
      return true;
    })
    .slice(0, 36)
    .map((link) => [link.url, { ...link, source: result.source }]))).values()];
const secondaryDetails = await mapLimit(secondaryLinks, 4, async (link) => {
  try {
    const page = await fetchDocument(link.url, link.source);
    const requirements = parseNoticeRequirements(page.body, now.toISOString());
    return {
      ...link,
      url: page.url,
      title: sourcePageTitle(page.body, link.title),
      officialUrl: officialApplicationUrl(page.body, page.url),
      requirements: requirements.textLength >= 160 ? requirements : null
    };
  } catch {
    return { ...link, requirements: null, officialUrl: '' };
  }
});
const sourceErrors = [];
for (const result of results) {
  const source = result.source;
  if (!result.ok) sourceErrors.push({ source: source.name, url: source.url, message: result.error });
  if (source.kind === 'aggregator') continue;
  for (const link of result.linksFound) {
    const existing = retained.get(link.url);
    const id = createHash('sha256').update(link.url).digest('hex').slice(0, 24);
    retained.set(link.url, {
      id,
      title: link.title,
      institution: source.name,
      city: source.city || 'Türkiye Geneli',
      educationField: isPlaceholder(existing?.educationField) ? null : existing.educationField,
      kpssRequirement: isPlaceholder(existing?.kpssRequirement) ? null : existing?.kpssRequirement,
      kpssMinScore: existing?.kpssMinScore ?? null,
      certificatesRequired: isPlaceholder(existing?.certificatesRequired) ? null : existing?.certificatesRequired,
      driverLicense: isPlaceholder(existing?.driverLicense) ? null : existing?.driverLicense,
      requirements: existing?.requirements || null,
      deadline: existing?.deadline || null,
      sourceName: source.name,
      officialUrl: link.url,
      recordType: 'official-announcement',
      createdAt: existing?.createdAt || now.toISOString(),
      lastSeenAt: now.toISOString()
    });
  }
}
function normalizedTitle(value) {
  return foldTR(value).replace(/\b(?:personel|memur|is|ilan|alimi|duyurusu|duyuru|basvuru|sozlesmeli|kadro|kamu|202\d)\b/giu, ' ')
    .replace(/[^a-z0-9]+/gu, ' ').trim().replace(/\s+/gu, ' ');
}
function matchingOfficialJob(title) {
  const wanted = normalizedTitle(title);
  if (!wanted) return null;
  const wantedTokens = new Set(wanted.split(' ').filter((token) => token.length > 2));
  let best = null;
  let bestScore = 0;
  let tied = false;
  for (const job of retained.values()) {
    if (job.recordType === 'third-party-listing') continue;
    try { if (!officialHost(new URL(job.officialUrl).hostname)) continue; } catch { continue; }
    const candidate = normalizedTitle(`${job.institution || ''} ${job.title}`);
    if (!candidate) continue;
    if (candidate === wanted || candidate.includes(wanted) || wanted.includes(candidate)) return job;
    const candidateTokens = new Set(candidate.split(' ').filter((token) => token.length > 2));
    const shared = [...wantedTokens].filter((token) => candidateTokens.has(token)).length;
    const score = shared / Math.max(1, Math.min(wantedTokens.size, candidateTokens.size));
    if (shared >= 2 && score > bestScore) { best = job; bestScore = score; tied = false; }
    else if (shared >= 2 && score === bestScore) tied = true;
  }
  return bestScore >= 0.82 && !tied ? best : null;
}
for (const detail of secondaryDetails) {
  if (!detail.requirements) continue;
  const match = matchingOfficialJob(detail.title);
  if (match) {
    match.secondaryRequirements = detail.requirements;
    match.secondaryAnalysisUrl = detail.url;
    match.secondarySourceName = detail.source.name;
    continue;
  }
  const key = detail.url;
  const existing = retained.get(key);
  retained.set(key, {
    id: createHash('sha256').update(key).digest('hex').slice(0, 24),
    title: detail.title,
    institution: detail.source.name,
    city: 'Türkiye Geneli',
    educationField: null,
    kpssRequirement: null,
    kpssMinScore: null,
    certificatesRequired: null,
    driverLicense: null,
    requirements: detail.requirements,
    deadline: existing?.deadline || null,
    sourceName: detail.source.name,
    sourceUrl: detail.url,
    analysisUrl: detail.url,
    officialUrl: detail.officialUrl || detail.url,
    recordType: 'third-party-listing',
    createdAt: existing?.createdAt || now.toISOString(),
    lastSeenAt: now.toISOString()
  });
}

// Keep recently observed links as a short-lived archive; do not list ancient
// links forever when a source later removes them from its active notices page.
const retentionLimit = now.getTime() - 90 * 24 * 60 * 60 * 1000;
const jobs = [...retained.values()]
  .filter((job) => Date.parse(job.lastSeenAt || job.createdAt || '') >= retentionLimit)
  .sort((a, b) => (b.lastSeenAt || b.createdAt || '').localeCompare(a.lastSeenAt || a.createdAt || ''))
  .slice(0, 1000);
for (const job of jobs) {
  if (isPlaceholder(job.educationField)) job.educationField = null;
  if (isPlaceholder(job.kpssRequirement)) job.kpssRequirement = null;
  if (isPlaceholder(job.certificatesRequired)) job.certificatesRequired = null;
  if (isPlaceholder(job.driverLicense)) job.driverLicense = null;
}

// Read a bounded number of newly discovered/stale official notices each run.
// The host cap keeps daily traffic low while the queue progresses over time.
const analysisRefreshMs = 30 * 24 * 60 * 60 * 1000;
const failedRetryMs = 24 * 60 * 60 * 1000;
const maxNoticeAnalyses = 100;
const analysisCandidates = jobs
  .filter((job) => {
    try {
      if (!officialHost(new URL(job.analysisUrl || job.officialUrl).hostname)
        && !(job.recordType === 'third-party-listing' && trustedAggregatorHost(new URL(job.analysisUrl || job.officialUrl).hostname))) return false;
    } catch {
      return false;
    }
    const analysis = job.requirements;
    const age = now.getTime() - Date.parse(analysis?.analyzedAt || 0);
    return !analysis || analysis.version !== 2
      || (analysis.status === 'unavailable' ? age >= failedRetryMs : age >= analysisRefreshMs);
  })
  .sort((a, b) => (b.lastSeenAt || b.createdAt || '').localeCompare(a.lastSeenAt || a.createdAt || ''));
const selectedAnalyses = [];
const analyzedHosts = new Set();
for (const job of analysisCandidates) {
    const hostname = new URL(job.analysisUrl || job.officialUrl).hostname;
  if (analyzedHosts.has(hostname)) continue;
  analyzedHosts.add(hostname);
  selectedAnalyses.push(job);
  if (selectedAnalyses.length >= maxNoticeAnalyses) break;
}

const noticeAnalyses = await mapLimit(selectedAnalyses, 6, async (job) => {
  try {
    const analysisSource = job.recordType === 'third-party-listing' ? { kind: 'aggregator' } : undefined;
    const page = await fetchDocument(job.analysisUrl || job.officialUrl, analysisSource);
    const requirements = parseNoticeRequirements(page.body, now.toISOString());
    if (requirements.textLength < 160) {
      return {
        job,
        requirements: {
          version: 2,
          status: 'unavailable',
          analyzedAt: now.toISOString(),
          message: 'İlan sayfasında okunabilir koşul metni bulunamadı.'
        }
      };
    }
    return { job, requirements };
  } catch (error) {
    return {
      job,
      requirements: {
        version: 2,
        status: 'unavailable',
        analyzedAt: now.toISOString(),
        message: `İlan metni alınamadı: ${String(error?.message || error).slice(0, 120)}`
      }
    };
  }
});
for (const { job, requirements } of noticeAnalyses) {
  job.requirements = requirements;
}
for (const job of retained.values()) {
  const secondary = job.secondaryRequirements;
  if (secondary?.status === 'read' && (!job.requirements || job.requirements.status === 'unavailable')) {
    job.requirements = { ...secondary, secondarySourceName: job.secondarySourceName, secondarySourceUrl: job.secondaryAnalysisUrl };
    continue;
  }
  if (!secondary?.status || !job.requirements || job.requirements.status !== 'read') continue;
  const primary = job.requirements;
  if (primary.education?.status === 'not_found' && secondary.education?.status === 'required') primary.education = secondary.education;
  if (primary.kpss?.status === 'not_found' && secondary.kpss?.status !== 'not_found') primary.kpss = secondary.kpss;
  else if (primary.kpss?.status === 'required' && secondary.kpss?.status === 'required') {
    primary.kpss = {
      ...primary.kpss,
      requirement: primary.kpss.requirement.match(/P\s*\d{2,3}/iu) ? primary.kpss.requirement : secondary.kpss.requirement,
      minScore: primary.kpss.minScore ?? secondary.kpss.minScore,
      minScoresByType: { ...(secondary.kpss.minScoresByType || {}), ...(primary.kpss.minScoresByType || {}) },
      evidence: [...new Set([...(primary.kpss.evidence || []), ...(secondary.kpss.evidence || [])])].slice(0, 2)
    };
  }
  if (primary.driverLicense?.status === 'not_found' && secondary.driverLicense?.status !== 'not_found') primary.driverLicense = secondary.driverLicense;
  if ((primary.certificates?.status === 'not_found' || primary.certificates?.status === 'mentioned') && secondary.certificates?.status === 'required') primary.certificates = secondary.certificates;
  primary.secondarySourceName = job.secondarySourceName;
  primary.secondarySourceUrl = job.secondaryAnalysisUrl;
}

const sourceResults = results.map((result) => ({
  id: result.source.id,
  name: result.source.name,
  kind: result.source.kind,
  url: result.checkedUrl || result.source.url,
  fallbackUsed: Boolean(result.fallbackUsed),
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
console.log(`İlan şartı analizi: ${noticeAnalyses.filter((item) => item.requirements.status === 'read').length}/${noticeAnalyses.length} metin okundu; kuyruğa alınan: ${selectedAnalyses.length}`);
for (const error of sourceErrors) console.log(`Kaynak erişilemedi: ${error.source} (${error.message})`);
