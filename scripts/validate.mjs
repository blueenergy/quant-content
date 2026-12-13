import { readArticles, readModules, validateContent } from './lib.mjs';

const modules = readModules();
const articles = readArticles();
const errors = validateContent(articles, modules);

console.log(`[validate] articles=${articles.length} modules=${modules.size}`);

if (errors.length) {
  console.error('[validate] failed:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log('[validate] ok');
