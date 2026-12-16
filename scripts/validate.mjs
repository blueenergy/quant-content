import { readArticles, readModules, validateContent } from './lib.mjs';
import { validateLetters } from './letters.mjs';

const modules = readModules();
const articles = readArticles();
const errors = validateContent(articles, modules);
const letters = validateLetters();

console.log(
  `[validate] articles=${articles.length} modules=${modules.size} letters=${letters.stats.zhCount} (en=${letters.stats.enCount})`,
);

if (errors.length || letters.errors.length) {
  console.error('[validate] failed:');
  for (const error of errors) console.error(`  - ${error}`);
  for (const error of letters.errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log('[validate] ok');
