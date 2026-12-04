// 检查 dist 中所有站内链接与锚点是否可达。用法：node scripts/check-links.mjs [dist]
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const htmlFiles = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) htmlFiles.push(p);
  }
};
walk(dist);

const idsCache = new Map();
const idsOf = (file) => {
  if (!idsCache.has(file)) {
    const html = readFileSync(file, 'utf8');
    idsCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsCache.get(file);
};

/** 把 URL 路径映射到 dist 中的文件（与 build.format: 'file' + trailingSlash: 'never' 对应）。 */
const resolve = (pathname) => {
  const p = decodeURIComponent(pathname);
  const candidates = p === '/' ? ['index.html'] : [p.slice(1), `${p.slice(1)}.html`, join(p.slice(1), 'index.html')];
  return candidates.map((c) => join(dist, c)).find((f) => existsSync(f) && statSync(f).isFile());
};

const errors = [];
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const page = '/' + relative(dist, file).replace(/\.html$/, '').replace(/(^|\/)index$/, '');
  for (const [, raw] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const href = raw.replaceAll('&amp;', '&');
    if (/^(https?:|mailto:|data:|javascript:|\/\/)/.test(href)) continue;
    if (href.startsWith('/pagefind/')) continue; // 由 pagefind 在构建后生成
    const url = new URL(href, `https://x${page}`);
    const target = url.pathname === page && href.startsWith('#') ? file : resolve(url.pathname);
    if (!target) {
      errors.push(`${relative(dist, file)}: 404 ${href}`);
      continue;
    }
    const hash = decodeURIComponent(url.hash.slice(1));
    if (hash && target.endsWith('.html') && !idsOf(target).has(hash)) {
      errors.push(`${relative(dist, file)}: 锚点不存在 ${href}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n✗ ${errors.length} 个失效链接`);
  process.exit(1);
}
console.log(`✓ ${htmlFiles.length} 个页面的站内链接与锚点全部可达`);
