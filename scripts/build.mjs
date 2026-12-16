import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT,
  DIST_DIR,
  THEME_DIR,
  ASSETS_DIR,
  SITE_URL,
  QQ_NUMBER,
  QQ_URL,
  readModules,
  readArticles,
  validateContent,
  articleMeta,
  articleSeo,
  listSeo,
  renderMarkdown,
  renderTitle,
  renderNav,
  renderCard,
  renderModuleLinks,
  fillTemplate,
  escapeHtml,
  escapeXml,
} from './lib.mjs';
import { buildLetters } from './letters.mjs';

const packageJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const modules = readModules();
const articles = readArticles();
const errors = validateContent(articles, modules);

if (errors.length) {
  console.error('[build] content validation failed:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

const siteDir = path.join(DIST_DIR, 'site');
const apiDir = path.join(DIST_DIR, 'articles');
fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(siteDir, { recursive: true });
fs.mkdirSync(apiDir, { recursive: true });

const layout = fs.readFileSync(path.join(THEME_DIR, 'layout.html'), 'utf8');
const themeCss = fs.readFileSync(path.join(THEME_DIR, 'article.css'), 'utf8');
const themeJs = fs.readFileSync(path.join(THEME_DIR, 'article.js'), 'utf8');
const listTemplate = fs.readFileSync(path.join(THEME_DIR, 'list.html'), 'utf8');
const moduleTemplate = fs.readFileSync(path.join(THEME_DIR, 'module.html'), 'utf8');
const listCss = fs.readFileSync(path.join(THEME_DIR, 'list.css'), 'utf8');

const metas = articles.map((article) => articleMeta(article, modules.get(article.data.module)));
const moduleCounts = new Map();
for (const meta of metas) {
  moduleCounts.set(meta.module, (moduleCounts.get(meta.module) || 0) + 1);
}

const heroCache = new Map();
function getHero(name) {
  if (!name) return { html: '', className: 'hero-grid hero-grid--solo' };
  if (!heroCache.has(name)) {
    heroCache.set(name, fs.readFileSync(path.join(THEME_DIR, 'hero', `${name}.html`), 'utf8'));
  }
  return {
    html: `<div class="hero-art" aria-hidden="true">\n${heroCache.get(name)}\n    </div>`,
    className: 'hero-grid',
  };
}

for (let index = 0; index < articles.length; index += 1) {
  const article = articles[index];
  const meta = metas[index];
  const module = modules.get(article.data.module);
  const body = article.data.format === 'html' ? article.content : renderMarkdown(article.content);
  const hero = getHero(article.data.hero_art);

  const html = fillTemplate(layout, {
    SEO_TITLE: `${article.data.title} | 悟空量化研究档案`,
    SEO_META: articleSeo(meta),
    THEME_CSS: themeCss,
    HEAD_EXTRA: '',
    NAV: renderNav(article.data.toc),
    MODULE_TITLE: escapeHtml(meta.module_title),
    HERO_CLASS: hero.className,
    TITLE_HTML: renderTitle(article.data),
    SUMMARY: escapeHtml(article.data.summary),
    KIND_LABEL: escapeHtml(meta.kind_label),
    PUBLISHED_AT: escapeHtml(meta.published_at),
    READING_TIME: String(meta.reading_time),
    HERO_ART: hero.html,
    BODY: body,
    CTA_KICKER: escapeHtml(module.cta_kicker || `${meta.module_title} · 模块订阅`),
    CTA_TITLE: escapeHtml(module.cta_title || '今天，要不要看一眼？'),
    CTA_BODY: escapeHtml(module.cta_body || '免费注册悟空量化，登录后查看这个模块。'),
    QQ_URL: escapeHtml(QQ_URL),
    QQ_NUMBER,
    QQ_IMAGE: '/articles/assets/qq-group.jpg',
    ARTICLE_JS: themeJs,
  });

  const articleDir = path.join(siteDir, meta.slug);
  fs.mkdirSync(articleDir, { recursive: true });
  fs.writeFileSync(path.join(articleDir, 'index.html'), html);

  fs.writeFileSync(
    path.join(apiDir, `${meta.slug}.json`),
    `${JSON.stringify({ ...meta, html: body, markdown: article.content }, null, 2)}\n`,
  );
  fs.writeFileSync(path.join(apiDir, `${meta.slug}.md`), article.raw);
}

const indexSeo = listSeo({
  title: '研究档案 | 悟空量化',
  description: '悟空量化的研究档案：把数据、口径和边界摊开，不荐股，不承诺收益。',
  canonical: `${SITE_URL}/articles/`,
  image: metas[0]?.cover_url || '',
});
const indexHtml = fillTemplate(listTemplate, {
  SEO_TITLE: '研究档案 | 悟空量化',
  SEO_META: indexSeo,
  LIST_CSS: listCss,
  MODULE_LINKS: renderModuleLinks(modules, articles),
  ARTICLE_CARDS: metas.map(renderCard).join('\n'),
  COUNT: String(metas.length),
});
fs.writeFileSync(path.join(siteDir, 'index.html'), indexHtml);

const modulePages = [];
for (const module of modules.values()) {
  const moduleMetas = metas.filter((meta) => meta.module === module.key);
  if (!moduleMetas.length) continue;

  const canonical = `${SITE_URL}/articles/modules/${module.key}/`;
  const moduleSeo = listSeo({
    title: `${module.title} · 研究档案 | 悟空量化`,
    description: module.why || `悟空量化「${module.title}」模块的研究档案。`,
    canonical,
    image: moduleMetas[0]?.cover_url || '',
  });
  const moduleHtml = fillTemplate(moduleTemplate, {
    SEO_TITLE: `${module.title} · 研究档案 | 悟空量化`,
    SEO_META: moduleSeo,
    LIST_CSS: listCss,
    MODULE_TITLE: escapeHtml(module.title),
    MODULE_WHY: escapeHtml(module.why || ''),
    ARTICLE_CARDS: moduleMetas.map(renderCard).join('\n'),
    COUNT: String(moduleMetas.length),
  });
  const moduleDir = path.join(siteDir, 'modules', module.key);
  fs.mkdirSync(moduleDir, { recursive: true });
  fs.writeFileSync(path.join(moduleDir, 'index.html'), moduleHtml);
  modulePages.push({ loc: canonical, lastmod: moduleMetas[0]?.updated_at || new Date().toISOString().slice(0, 10) });
}

fs.cpSync(ASSETS_DIR, path.join(siteDir, 'assets'), { recursive: true });

const letters = buildLetters(siteDir);

const today = new Date().toISOString().slice(0, 10);
const sitemapUrls = [
  { loc: `${SITE_URL}/articles/`, lastmod: today },
  ...metas.map((meta) => ({ loc: meta.canonical, lastmod: meta.updated_at })),
  ...modulePages,
  ...letters.urls,
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (item) => `  <url>
    <loc>${escapeXml(item.loc)}</loc>
    <lastmod>${escapeXml(item.lastmod)}</lastmod>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(siteDir, 'sitemap.xml'), sitemap);

fs.writeFileSync(
  path.join(siteDir, 'robots.txt'),
  `User-agent: *\nAllow: /articles/\n\nSitemap: ${SITE_URL}/articles/sitemap.xml\n`,
);

const feedItems = metas
  .slice(0, 20)
  .map(
    (meta) => `    <item>
      <title>${escapeXml(meta.title)}</title>
      <link>${escapeXml(meta.canonical)}</link>
      <guid>${escapeXml(meta.canonical)}</guid>
      <pubDate>${new Date(`${meta.published_at}T00:00:00+08:00`).toUTCString()}</pubDate>
      <description>${escapeXml(meta.summary)}</description>
    </item>`,
  )
  .join('\n');
const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>悟空量化研究档案</title>
    <link>${SITE_URL}/articles/</link>
    <description>把数据、口径和边界摊开，不荐股，不承诺收益。</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${feedItems}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(siteDir, 'feed.xml'), feed);

const manifest = {
  version: packageJson.version,
  generated_at: new Date().toISOString(),
  site: SITE_URL,
  articles: metas,
  modules: [...modules.values()].map((module) => ({
    ...module,
    article_count: moduleCounts.get(module.key) || 0,
  })),
  libraries: [letters.summary],
};
fs.writeFileSync(path.join(DIST_DIR, 'content.json'), `${JSON.stringify(manifest, null, 2)}\n`);

console.log(`[build] articles=${articles.length} modules=${modules.size}`);
console.log(`[build] letters=${letters.stats.zhCount} (en=${letters.stats.enCount})`);
console.log(`[build] site:     ${path.relative(ROOT, siteDir)}`);
console.log(`[build] manifest: ${path.relative(ROOT, path.join(DIST_DIR, 'content.json'))}`);
console.log(`[build] articles: ${path.relative(ROOT, apiDir)}`);
