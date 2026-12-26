// Fails when a page in dist/ points at a page, asset or heading that does not exist.
import { existsSync, globSync, readFileSync } from 'node:fs';

const pages = new Map(globSync('dist/**/*.html').map((file) => [file, readFileSync(file, 'utf8')]));
// The address the site is built for, with the base path, such as https://example.org/docs/
const root = pages.get('dist/index.html').match(/<link rel="canonical" href="([^"]+)"/)[1];
const broken = new Set();
for (const [file, html] of pages) {
	const page = new URL(file.replace(/^dist\//, '').replace(/index\.html$/, ''), root);
	for (const [, link] of html.matchAll(/<(?:a|link(?! rel="canonical")|script|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
		const url = new URL(link, page);
		if (url.origin !== page.origin) continue;
		const address = url.origin + url.pathname;
		const target = address.replace(root, 'dist/').replace(/\/$/, '/index.html');
		const id = url.hash.slice(1);
		const found = address.startsWith(root) && (pages.get(target) ?? existsSync(target));
		if (!found || (id && !found.includes?.(`id="${id}"`))) broken.add(`${file}: ${link}`);
	}
}
// Pagefind 1.6.0 crashes on CPUs without BMI2 and the build still exits 0, hence the override in
// package.json: https://github.com/Pagefind/pagefind/issues/1425
if (!existsSync('dist/pagefind/pagefind.js')) broken.add('dist/pagefind: the search index is missing');
if (broken.size) {
	console.error([`${pages.size} pages, ${broken.size} problems`, ...broken].join('\n'));
	process.exit(1);
}
console.log(`${pages.size} pages, no broken links`);
