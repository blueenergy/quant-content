import fs from 'node:fs';
import path from 'node:path';
import fg from 'fast-glob';
import matter from 'gray-matter';
import yaml from 'js-yaml';
import MarkdownIt from 'markdown-it';

export const ROOT = process.cwd();
export const ARTICLES_DIR = path.join(ROOT, 'articles');
export const MODULES_DIR = path.join(ROOT, 'modules');
export const ASSETS_DIR = path.join(ROOT, 'assets');
export const THEME_DIR = path.join(ROOT, 'theme');
export const DIST_DIR = path.join(ROOT, 'dist');

export const SITE_URL = 'https://www.wukongquant.top';
export const QQ_NUMBER = '1094178091';
export const QQ_URL = 'https://qun.qq.com/universal-share/share?ac=1&authKey=jmkqEvG5P1aBa%2B4x15gD62hiBjFykSBdu99coyYxw3iAvDiem2FPiX6YeikyyPEg&busi_data=eyJncm91cENvZGUiOiIxMDk0MTc4MDkxIiwidG9rZW4iOiJ2a1BkUjFTSVI0ajMzb01KZGxuQlFrdmtlM3E3ZzlTaG1tQ0JwNTZrUFUvbWprcXZrOWhVcWxFV0dDOXk2OWFNIiwidWluIjoiMjQ2MDY4NiJ9&data=qyWHq2z--gnyK_iVS1uuhaGixfoIw9o7xDRDDUYFDb92vlhWzPSHVQwQL2uPSJs2mg4zTmZHFyYWLfO-6pfpWg&svctype=4&tempid=h5_group_info';

export const KINDS = {
  why: '为什么做',
  research: '研究',
  design: '设计',
  release: '发布',
  guide: '指南',
};

export const STATUSES = ['active', 'superseded', 'archived'];

const md = new MarkdownIt({
  html: true,
  linkify: true,
  breaks: false,
});

const ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ENTITIES[ch]);
}

export function escapeXml(value) {
  return escapeHtml(value);
}

export function normalizeDate(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value ?? '');
}

export function renderMarkdown(content) {
  return md.render(content);
}

export function readModules() {
  const files = fg.sync('*.yaml', { cwd: MODULES_DIR, absolute: true });
  const modules = new Map();
  for (const file of files) {
    const data = yaml.load(fs.readFileSync(file, 'utf8')) || {};
    if (!data.key) throw new Error(`${file}: missing module key`);
    modules.set(data.key, data);
  }
  return modules;
}

export function readArticles() {
  const files = fg.sync('**/*.md', { cwd: ARTICLES_DIR, absolute: true });
  return files
    .map((file) => {
      const raw = fs.readFileSync(file, 'utf8');
      const parsed = matter(raw);
      return {
        file,
        relative: path.relative(ROOT, file),
        data: parsed.data,
        content: parsed.content.trim(),
        raw,
      };
    })
    .sort((a, b) => String(b.data.published_at || '').localeCompare(String(a.data.published_at || '')));
}

export function assetExists(cover) {
  const rel = String(cover || '')
    .replace(/^\/articles\//, '')
    .replace(/^\//, '');
  if (!rel || /^https?:\/\//.test(rel)) return false;
  return fs.existsSync(path.join(ROOT, rel));
}

export function readingTime(content) {
  const text = content.replace(/<[^>]+>/g, ' ');
  const chinese = (text.match(/[㐀-鿿]/g) || []).length;
  const words = (text.match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(1, Math.round(chinese / 350 + words / 200));
}

export function validateContent(articles, modules) {
  const errors = [];
  const slugs = new Map();
  const required = [
    'title',
    'slug',
    'kind',
    'module',
    'series',
    'summary',
    'question',
    'thesis',
    'why',
    'published_at',
    'updated_at',
    'boundary',
    'cover',
    'status',
  ];

  for (const article of articles) {
    const d = article.data;
    const at = article.relative;

    for (const key of required) {
      if (!d[key] || (typeof d[key] === 'string' && !d[key].trim())) {
        errors.push(`${at}: missing required field "${key}"`);
      }
    }

    if (d.kind && !KINDS[d.kind]) {
      errors.push(`${at}: unknown kind "${d.kind}" (expected ${Object.keys(KINDS).join(', ')})`);
    }
    if (d.status && !STATUSES.includes(d.status)) {
      errors.push(`${at}: unknown status "${d.status}" (expected ${STATUSES.join(', ')})`);
    }
    if (d.format && !['markdown', 'html'].includes(d.format)) {
      errors.push(`${at}: unknown format "${d.format}" (expected markdown or html)`);
    }
    if (['why', 'research'].includes(d.kind) && !d.data_as_of) {
      errors.push(`${at}: ${d.kind} articles must declare data_as_of`);
    }
    if (d.slug) {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(d.slug)) {
        errors.push(`${at}: slug must match /^[a-z0-9][a-z0-9-]*$/`);
      }
      if (slugs.has(d.slug)) {
        errors.push(`${at}: duplicate slug "${d.slug}" (also in ${slugs.get(d.slug)})`);
      } else {
        slugs.set(d.slug, at);
      }
    }
    if (d.module && !modules.has(d.module)) {
      errors.push(`${at}: unknown module "${d.module}" (add modules/${d.module}.yaml)`);
    }
    if (d.title_em && d.title && !String(d.title).includes(d.title_em)) {
      errors.push(`${at}: title_em "${d.title_em}" is not a substring of title`);
    }
    for (const key of ['published_at', 'updated_at', 'data_as_of']) {
      const value = normalizeDate(d[key]);
      if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        errors.push(`${at}: ${key} must be YYYY-MM-DD`);
      }
    }
    if (d.cover && !assetExists(d.cover)) {
      errors.push(`${at}: cover asset not found: ${d.cover}`);
    }
    if (d.hero_art) {
      const hero = path.join(THEME_DIR, 'hero', `${d.hero_art}.html`);
      if (!fs.existsSync(hero)) {
        errors.push(`${at}: hero_art file not found: theme/hero/${d.hero_art}.html`);
      }
    }
    if (d.reading_time != null && (!Number.isInteger(d.reading_time) || d.reading_time < 1)) {
      errors.push(`${at}: reading_time must be a positive integer`);
    }
    for (const item of d.toc || []) {
      if (!article.content.includes(`id="${item.id}"`)) {
        errors.push(`${at}: toc id "${item.id}" not found in body`);
      }
    }
  }

  for (const article of articles) {
    for (const key of ['related', 'supersedes']) {
      for (const ref of article.data[key] || []) {
        if (!slugs.has(ref)) {
          errors.push(`${article.relative}: ${key} references unknown slug "${ref}"`);
        }
      }
    }
  }

  return errors;
}

export function articleMeta(article, module) {
  const d = article.data;
  const meta = {
    ...d,
    published_at: normalizeDate(d.published_at),
    updated_at: normalizeDate(d.updated_at),
    url: `/articles/${d.slug}/`,
    canonical: `${SITE_URL}/articles/${d.slug}/`,
    kind_label: KINDS[d.kind] || d.kind,
    module_title: module?.title || d.module,
    reading_time: d.reading_time || readingTime(article.content),
    cover_url: d.cover ? `${SITE_URL}${d.cover}` : '',
  };
  if (d.data_as_of) meta.data_as_of = normalizeDate(d.data_as_of);
  return meta;
}

export function articleSeo(meta) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: meta.title,
    description: meta.summary,
    datePublished: meta.published_at,
    dateModified: meta.updated_at,
    author: { '@type': 'Organization', name: '悟空量化' },
    publisher: { '@type': 'Organization', name: '悟空量化' },
    mainEntityOfPage: meta.canonical,
    image: meta.cover_url,
  };
  const json = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
  return [
    `<meta name="description" content="${escapeHtml(meta.summary)}">`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}">`,
    '<meta property="og:type" content="article">',
    '<meta property="og:site_name" content="悟空量化">',
    `<meta property="og:title" content="${escapeHtml(meta.title)}">`,
    `<meta property="og:description" content="${escapeHtml(meta.summary)}">`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}">`,
    meta.cover_url ? `<meta property="og:image" content="${escapeHtml(meta.cover_url)}">` : '',
    `<meta property="article:published_time" content="${escapeHtml(meta.published_at)}">`,
    `<meta property="article:modified_time" content="${escapeHtml(meta.updated_at)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<script type="application/ld+json">${json}</script>`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function listSeo({ title, description, canonical, image }) {
  return [
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="悟空量化">',
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    image ? `<meta property="og:image" content="${escapeHtml(image)}">` : '',
    '<meta name="twitter:card" content="summary_large_image">',
  ]
    .filter(Boolean)
    .join('\n');
}

export function renderTitle(data) {
  const title = escapeHtml(data.title);
  const em = data.title_em ? escapeHtml(data.title_em) : '';
  if (!em) return title;
  const index = title.indexOf(em);
  if (index < 0) return title;
  return `${title.slice(0, index)}<em>${em}</em>${title.slice(index + em.length)}`;
}

export function renderNav(toc) {
  return (toc || [])
    .map((item) => `<a href="#${escapeHtml(item.id)}">${escapeHtml(item.label)}</a>`)
    .join('\n      ');
}

export function renderCard(meta) {
  return `<a class="card" href="${escapeHtml(meta.url)}">
  <div class="card__media"><img src="${escapeHtml(meta.cover)}" alt="${escapeHtml(meta.title)}" loading="lazy"></div>
  <div class="card__body">
    <span class="card__meta">${escapeHtml(meta.kind_label)} · ${escapeHtml(meta.module_title)} · ${escapeHtml(meta.published_at)} · ${meta.reading_time} 分钟</span>
    <h2>${escapeHtml(meta.title)}</h2>
    <p>${escapeHtml(meta.summary)}</p>
    <span class="card__more">阅读全文 →</span>
  </div>
</a>`;
}

export function renderModuleLinks(modules, articles) {
  const counts = new Map();
  for (const article of articles) {
    const key = article.data.module;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...modules.values()]
    .filter((module) => counts.get(module.key))
    .map(
      (module) =>
        `<a class="module-chip" href="/articles/modules/${escapeHtml(module.key)}/">${escapeHtml(module.title)}<span>${counts.get(module.key)}</span></a>`,
    )
    .join('\n');
}

export function fillTemplate(template, tokens) {
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(tokens, key) ? tokens[key] : match,
  );
}
