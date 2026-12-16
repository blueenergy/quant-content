import fs from 'node:fs';
import path from 'node:path';
import fg from 'fast-glob';
import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';
import {
  ROOT,
  SITE_URL,
  escapeHtml,
  readingTime,
  fillTemplate,
} from './lib.mjs';

export const LIBRARY_KEY = 'buffett';
export const LIBRARY_PATH = '/articles/buffett/';
export const LIBRARY_TITLE = '巴菲特致股东信';
export const LIBRARY_TITLE_EN = 'Letters to Shareholders';
export const LIBRARY_DIR = path.join(ROOT, 'library', LIBRARY_KEY);
export const LIBRARY_URL = `${SITE_URL}${LIBRARY_PATH}`;

const THEME_DIR = path.join(ROOT, 'theme');

const GROUPS = [
  {
    key: 'partnership',
    label: '合伙公司信',
    label_en: 'Partnership Letters',
    note: '1957—1970 · 巴菲特合伙企业时期',
  },
  {
    key: 'berkshire-early',
    label: '伯克希尔早期信',
    label_en: 'Early Berkshire Letters',
    note: '1969—1976 · 早期未公开年度信',
  },
  {
    key: 'berkshire-annual',
    label: '伯克希尔年度信',
    label_en: 'Berkshire Annual Letters',
    note: '1977—2022 · 伯克希尔年度致股东信',
  },
];

const md = new MarkdownIt({
  html: true,
  linkify: true,
  breaks: false,
});

function stripTags(value) {
  return String(value ?? '').replace(/<[^>]*>/g, '');
}

function decodeEntities(value) {
  return String(value ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function firstHeading(content) {
  const match = content.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : '';
}

function wikilinkId(value) {
  const match = String(value ?? '').match(/\[\[([^\]|]+)/);
  if (!match) return '';
  return path.basename(match[1].trim(), '.md');
}

function dateParts(id) {
  const match = id.match(/(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);
  if (!match) return { year: 0, label: '', sort: '' };
  const [, year, month = '', day = ''] = match;
  return {
    year: Number(year),
    label: month && day ? `${year}.${month}.${day}` : year,
    sort: month && day ? `${year}-${month}-${day}` : `${year}-12-31`,
  };
}

function cleanBody(content) {
  let body = content.trim();
  body = body.replace(/^#\s+[^\n]*(?:\r?\n)+/, '');

  const lines = body.split(/\r?\n/);
  let index = 0;
  while (index < lines.length && !lines[index].trim()) index += 1;

  if (index < lines.length && lines[index].trim().startsWith('>')) {
    const block = [];
    while (index < lines.length && lines[index].trim().startsWith('>')) {
      block.push(lines[index]);
      index += 1;
    }
    if (block.some((line) => /来源|中文译本|English|source/i.test(line))) {
      while (index < lines.length && !lines[index].trim()) index += 1;
      body = lines.slice(index).join('\n');
    }
  }

  // The source notes live in Obsidian. Replace any remaining wikilinks with
  // their display text so the public pages never expose vault paths.
  body = body
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, (_, target) => path.basename(target.trim(), '.md'));

  return body.trim();
}

function renderBody(body, lang) {
  const toc = [];
  let headingIndex = 0;
  let html = md.render(body);

  html = html.replace(/<h([2-4])>([\s\S]*?)<\/h\1>/g, (_, level, inner) => {
    headingIndex += 1;
    const id = `${lang}-s${headingIndex}`;
    const label = decodeEntities(stripTags(inner)).replace(/\s+/g, ' ').trim();
    toc.push({ id, level: Number(level), label });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });

  return { html, toc };
}

function readFile(file, lang) {
  const raw = fs.readFileSync(file, 'utf8');
  const parsed = matter(raw);
  const id = path.basename(file, '.md').replace(/-zh$/, '');
  const title = firstHeading(parsed.content) || path.basename(file, '.md');
  const body = cleanBody(parsed.content);
  const date = dateParts(id);
  const rendered = renderBody(body, lang);

  return {
    file,
    raw,
    data: parsed.data,
    id,
    lang,
    title,
    body,
    html: rendered.html,
    toc: rendered.toc,
    reading_time: readingTime(body),
    year: date.year,
    date_label: date.label,
    sort: date.sort,
    group: path.basename(path.dirname(file)),
  };
}

function groupFor(item) {
  if (item.group === 'partnership') return 'partnership';
  return item.year <= 1976 ? 'berkshire-early' : 'berkshire-annual';
}

function groupMeta(key) {
  return GROUPS.find((group) => group.key === key) || GROUPS[0];
}

function renderToc(toc) {
  if (!toc.length) {
    return '<p class="toc-empty">全文未分节</p>';
  }
  return `<ol class="toc-list">${toc
    .map(
      (item) =>
        `<li class="toc-l${item.level}"><a href="#${escapeHtml(item.id)}">${escapeHtml(item.label)}</a></li>`,
    )
    .join('')}</ol>`;
}

function renderRow(item) {
  const group = groupMeta(item.group_key);
  const search = [
    item.title,
    item.en?.title || '',
    item.year,
    group.label,
    item.date_label,
  ]
    .join(' ')
    .toLowerCase();
  const englishLabel = item.en
    ? escapeHtml(item.en.title)
    : item.related_en
      ? '英文汇编中相关：' + escapeHtml(item.related_en.title)
      : '英文汇编未单列';
  const langLabel = item.en ? '中 · EN' : '中文';
  const href = `${LIBRARY_PATH}${item.id}/`;

  return `<li class="letter-row" data-group="${escapeHtml(item.group_key)}" data-year="${item.year}" data-search="${escapeHtml(search)}">
  <a href="${escapeHtml(href)}">
    <span class="row-year">${escapeHtml(String(item.year))}</span>
    <span class="row-main">
      <span class="row-title">${escapeHtml(item.title)}</span>
      <span class="row-en">${englishLabel}</span>
    </span>
    <span class="row-kind">${escapeHtml(group.label)}</span>
    <span class="row-lang">${langLabel}</span>
    <span class="row-time">${item.reading_time} 分钟</span>
    <span class="row-arrow" aria-hidden="true">→</span>
  </a>
</li>`;
}

function renderGroupSection(group, items) {
  if (!items.length) return '';
  return `<section class="letter-group" data-group-section="${escapeHtml(group.key)}">
  <header class="group-head">
    <div>
      <p class="group-kicker">${escapeHtml(group.note)}</p>
      <h2>${escapeHtml(group.label)}<span>${escapeHtml(group.label_en)}</span></h2>
    </div>
    <p class="group-count">${items.length} 封</p>
  </header>
  <ol class="letter-list">
    ${items.map(renderRow).join('\n')}
  </ol>
</section>`;
}

function renderPager(target, direction, className = '') {
  const labelZh = direction === 'prev' ? '← 上一封' : '下一封 →';
  const labelEn = direction === 'prev' ? '← Previous' : 'Next →';
  if (!target) {
    return `<span class="pager is-empty ${className}"><span class="pager-dir"><span class="lang-zh">${labelZh}</span><span class="lang-en">${labelEn}</span></span><span class="pager-title"><span class="lang-zh">没有更多了</span><span class="lang-en">No more letters</span></span></span>`;
  }
  return `<a class="pager ${className}" href="${escapeHtml(`${LIBRARY_PATH}${target.id}/`)}">
  <span class="pager-dir"><span class="lang-zh">${labelZh}</span><span class="lang-en">${labelEn}</span></span>
  <span class="pager-title lang-zh">${escapeHtml(target.title)}</span>
  <span class="pager-title lang-en">${escapeHtml(target.en?.title || target.title)}</span>
  <span class="pager-year">${escapeHtml(String(target.year))}</span>
</a>`;
}

function renderSidePager(target, direction) {
  if (!target) return '<span class="side-pager is-empty">—</span>';
  const labelZh = direction === 'prev' ? '← 上一封' : '下一封 →';
  const labelEn = direction === 'prev' ? '← Previous' : 'Next →';
  return `<a class="side-pager" href="${escapeHtml(`${LIBRARY_PATH}${target.id}/`)}">
  <span><span class="lang-zh">${labelZh}</span><span class="lang-en">${labelEn}</span></span>
  <b class="lang-zh">${escapeHtml(target.title)}</b>
  <b class="lang-en">${escapeHtml(target.en?.title || target.title)}</b>
</a>`;
}

function seoForLetter(item) {
  const url = `${LIBRARY_URL}${item.id}/`;
  const title = `${item.title} | ${LIBRARY_TITLE} | 悟空量化`;
  const description = `${item.title}。${item.en ? `English: ${item.en.title}。` : ''}巴菲特致股东信中文译本与英文原文对照阅读。`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: item.title,
    alternativeHeadline: item.en?.title || undefined,
    description,
    author: { '@type': 'Person', name: 'Warren Buffett' },
    publisher: { '@type': 'Organization', name: '悟空量化' },
    inLanguage: 'zh-CN',
    url,
    isPartOf: {
      '@type': 'CollectionPage',
      name: LIBRARY_TITLE,
      url: LIBRARY_URL,
    },
  };
  return {
    title,
    html: [
      `<meta name="description" content="${escapeHtml(description)}">`,
      `<link rel="canonical" href="${escapeHtml(url)}">`,
      `<link rel="alternate" hreflang="zh-CN" href="${escapeHtml(url)}">`,
      item.en ? `<link rel="alternate" hreflang="en" href="${escapeHtml(url)}?lang=en">` : '',
      '<meta property="og:type" content="article">',
      '<meta property="og:site_name" content="悟空量化">',
      `<meta property="og:title" content="${escapeHtml(item.title)}">`,
      `<meta property="og:description" content="${escapeHtml(description)}">`,
      `<meta property="og:url" content="${escapeHtml(url)}">`,
      '<meta name="twitter:card" content="summary">',
      `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

function seoForIndex(stats) {
  const description = `巴菲特致股东信 1957—2022：${stats.zhCount} 封中文译本、${stats.enCount} 封英文原文，按年份与阶段编排，支持中英对照阅读。`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: LIBRARY_TITLE,
    alternateName: LIBRARY_TITLE_EN,
    description,
    url: LIBRARY_URL,
    isPartOf: { '@type': 'WebSite', name: '悟空量化', url: SITE_URL },
    about: { '@type': 'Person', name: 'Warren Buffett' },
  };
  return [
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${escapeHtml(LIBRARY_URL)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="悟空量化">',
    `<meta property="og:title" content="${escapeHtml(`${LIBRARY_TITLE} | 悟空量化`)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(LIBRARY_URL)}">`,
    '<meta name="twitter:card" content="summary">',
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].join('\n');
}

export function readLetters() {
  const errors = [];
  const enFiles = fg.sync('**/*.md', {
    cwd: path.join(LIBRARY_DIR, 'en'),
    absolute: true,
  });
  const zhFiles = fg.sync('**/*.md', {
    cwd: path.join(LIBRARY_DIR, 'zh'),
    absolute: true,
  });

  const enById = new Map();
  const zhById = new Map();

  for (const file of enFiles) {
    const item = readFile(file, 'en');
    if (enById.has(item.id)) errors.push(`duplicate English letter id "${item.id}"`);
    enById.set(item.id, item);
  }
  for (const file of zhFiles) {
    const item = readFile(file, 'zh');
    if (zhById.has(item.id)) errors.push(`duplicate Chinese letter id "${item.id}"`);
    zhById.set(item.id, item);
  }

  const usedEnglish = new Set();
  const entries = [];

  for (const zh of zhById.values()) {
    const groupKey = groupFor(zh);
    const group = groupMeta(groupKey);
    const matchId = wikilinkId(zh.data.matched_en);
    const relatedId = wikilinkId(zh.data.related_en);
    const en = matchId ? enById.get(matchId) : null;
    const relatedEn = relatedId ? enById.get(relatedId) : null;

    if (matchId && !en) errors.push(`${path.relative(ROOT, zh.file)}: matched English not found: ${matchId}`);
    if (en) usedEnglish.add(en.id);

    if (!zh.title) errors.push(`${path.relative(ROOT, zh.file)}: missing # title`);
    if (!zh.body) errors.push(`${path.relative(ROOT, zh.file)}: empty body`);
    if (!/^[a-z0-9][a-z0-9-]*$/.test(zh.id)) errors.push(`${path.relative(ROOT, zh.file)}: invalid id "${zh.id}"`);
    if (!zh.date_label) errors.push(`${path.relative(ROOT, zh.file)}: cannot parse year from "${zh.id}"`);

    entries.push({
      ...zh,
      group_key: groupKey,
      group_label: group.label,
      group_label_en: group.label_en,
      en,
      related_en: relatedEn,
      has_en: Boolean(en),
      sort: zh.sort || `${zh.year}-12-31`,
    });
  }

  for (const en of enById.values()) {
    if (!usedEnglish.has(en.id)) errors.push(`${path.relative(ROOT, en.file)}: English letter is not matched by any Chinese letter`);
    if (!en.title) errors.push(`${path.relative(ROOT, en.file)}: missing # title`);
  }

  entries.sort((a, b) => a.sort.localeCompare(b.sort) || a.title.localeCompare(b.title));

  const stats = {
    zhCount: entries.length,
    enCount: enById.size,
    groupCount: GROUPS.length,
    yearMin: entries.length ? Math.min(...entries.map((item) => item.year)) : 0,
    yearMax: entries.length ? Math.max(...entries.map((item) => item.year)) : 0,
  };

  return { entries, errors, stats };
}

export function validateLetters() {
  const { entries, errors, stats } = readLetters();
  return { entries, errors, stats };
}

export function buildLetters(siteDir) {
  const { entries, errors, stats } = readLetters();
  if (errors.length) {
    throw new Error(`letter validation failed:\n${errors.map((error) => `  - ${error}`).join('\n')}`);
  }

  const libraryDir = path.join(siteDir, 'buffett');
  fs.mkdirSync(libraryDir, { recursive: true });

  const css = fs.readFileSync(path.join(THEME_DIR, 'letters.css'), 'utf8');
  const js = fs.readFileSync(path.join(THEME_DIR, 'letters.js'), 'utf8');
  const listTemplate = fs.readFileSync(path.join(THEME_DIR, 'letters-list.html'), 'utf8');
  const letterTemplate = fs.readFileSync(path.join(THEME_DIR, 'letters-letter.html'), 'utf8');

  fs.writeFileSync(path.join(libraryDir, 'letters.css'), css);
  fs.writeFileSync(path.join(libraryDir, 'letters.js'), js);

  const groups = GROUPS.map((group) => ({
    ...group,
    items: entries.filter((item) => item.group_key === group.key),
  }));

  const indexHtml = fillTemplate(listTemplate, {
    SEO_META: seoForIndex(stats),
    PAGE_TITLE: `${LIBRARY_TITLE} | 悟空量化`,
    ZH_COUNT: String(stats.zhCount),
    EN_COUNT: String(stats.enCount),
    COUNT: String(entries.length),
    PARTNERSHIP_COUNT: String(groups.find((group) => group.key === 'partnership')?.items.length || 0),
    EARLY_COUNT: String(groups.find((group) => group.key === 'berkshire-early')?.items.length || 0),
    ANNUAL_COUNT: String(groups.find((group) => group.key === 'berkshire-annual')?.items.length || 0),
    YEAR_MIN: String(stats.yearMin),
    YEAR_MAX: String(stats.yearMax),
    YEAR_SPAN: String(stats.yearMax - stats.yearMin),
    GROUP_COUNTS: groups.map((group) => `<span data-count-for="${escapeHtml(group.key)}">${group.items.length}</span>`).join(''),
    GROUP_SECTIONS: groups.map((group) => renderGroupSection(group, group.items)).join('\n'),
  });
  fs.writeFileSync(path.join(libraryDir, 'index.html'), indexHtml);

  const urls = [{ loc: LIBRARY_URL, lastmod: new Date().toISOString().slice(0, 10) }];

  for (let index = 0; index < entries.length; index += 1) {
    const item = entries[index];
    const previous = entries[index - 1];
    const next = entries[index + 1];
    const seo = seoForLetter(item);
    const titleEn = item.en?.title || item.title;
    const sourceNoteZh = item.en
      ? `<p><b>中文译本</b> 来自《沃伦·巴菲特全集（1951—2023完整中文精译版）》，译者/出版方未署名。译文仅供对照阅读，数字与表格请以英文原文或 PDF 原件为准。</p>`
      : `<p><b>中文译本</b> 来自《沃伦·巴菲特全集（1951—2023完整中文精译版）》，译者/出版方未署名。英文汇编未单列此信${item.related_en ? `，相关英文材料见 <a href="${escapeHtml(`${LIBRARY_PATH}${item.related_en.id}/`)}">${escapeHtml(item.related_en.title)}</a>` : ''}。</p>`;

    const html = fillTemplate(letterTemplate, {
      SEO_META: seo.html,
      PAGE_TITLE: seo.title,
      HAS_EN: String(Boolean(item.en)),
      ID: escapeHtml(item.id),
      TITLE_ZH: escapeHtml(item.title),
      TITLE_EN: escapeHtml(titleEn),
      TITLE_ZH_ATTR: escapeHtml(item.title),
      TITLE_EN_ATTR: escapeHtml(titleEn),
      GROUP_LABEL_ZH: escapeHtml(item.group_label),
      GROUP_LABEL_EN: escapeHtml(item.group_label_en),
      DATE_LABEL: escapeHtml(item.date_label),
      YEAR: escapeHtml(String(item.year)),
      META_ZH: `中文译本 · 约 ${item.reading_time} 分钟`,
      META_EN: item.en ? `English original · ~${item.en.reading_time} min` : 'English original not included',
      EN_DISABLED: item.en ? '' : 'disabled aria-disabled="true" title="这封没有单独的英文原文"',
      EN_MISSING_LABEL: item.en ? '' : '<i>未收录</i>',
      SIDE_NOTE_ZH: item.en ? '中文译本 + 英文原文' : '中文译本',
      SIDE_NOTE_EN: item.en ? 'Chinese translation + English original' : 'Chinese translation',
      TOC_ZH: renderToc(item.toc),
      TOC_EN: item.en ? renderToc(item.en.toc) : '<p class="toc-empty">英文原文未收录</p>',
      BODY_ZH: item.html,
      BODY_EN: item.en ? item.en.html : '',
      SOURCE_NOTE_ZH: sourceNoteZh,
      SOURCE_NOTE_EN: item.en
        ? `<p><b>English original</b> from <i>Warren Buffett Compilation</i> (Kevin G, 12mv2.com, 2021). Tables were converted from PDF and may be damaged; check the original annual report for numbers and tables.</p>`
        : '',
      PAGER_PREV: renderPager(previous, 'prev'),
      PAGER_NEXT: renderPager(next, 'next'),
      SIDE_PREV: renderSidePager(previous, 'prev'),
      SIDE_NEXT: renderSidePager(next, 'next'),
    });

    const dir = path.join(libraryDir, item.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    urls.push({
      loc: `${LIBRARY_URL}${item.id}/`,
      lastmod: new Date().toISOString().slice(0, 10),
    });
  }

  const manifest = {
    key: LIBRARY_KEY,
    title: LIBRARY_TITLE,
    title_en: LIBRARY_TITLE_EN,
    url: LIBRARY_PATH,
    canonical: LIBRARY_URL,
    count: entries.length,
    count_en: stats.enCount,
    year_start: stats.yearMin,
    year_end: stats.yearMax,
    groups: groups.map((group) => ({
      key: group.key,
      title: group.label,
      title_en: group.label_en,
      count: group.items.length,
    })),
    entries: entries.map((item) => ({
      id: item.id,
      url: `${LIBRARY_PATH}${item.id}/`,
      canonical: `${LIBRARY_URL}${item.id}/`,
      title: item.title,
      title_en: item.en?.title || null,
      group: item.group_key,
      year: item.year,
      date: item.date_label,
      reading_time: item.reading_time,
      reading_time_en: item.en?.reading_time || null,
      has_en: item.has_en,
      related_en: item.related_en?.id || null,
    })),
  };
  fs.writeFileSync(path.join(libraryDir, 'letters.json'), `${JSON.stringify(manifest, null, 2)}\n`);

  return {
    summary: {
      key: LIBRARY_KEY,
      title: LIBRARY_TITLE,
      title_en: LIBRARY_TITLE_EN,
      url: LIBRARY_PATH,
      count: entries.length,
      count_en: stats.enCount,
      year_start: stats.yearMin,
      year_end: stats.yearMax,
    },
    urls,
    stats,
  };
}
