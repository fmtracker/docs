// Fails when a page in dist/ points at a page, asset or heading that does not exist.
import { existsSync, globSync, readFileSync } from 'node:fs';

const pages = new Map(globSync('dist/**/*.html').map((file) => [file, readFileSync(file, 'utf8')]));
const broken = new Set();
for (const [file, html] of pages) {
	for (const [, link] of html.matchAll(/<(?:a|link|script|img)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
		if (!/^[/#]/.test(link)) continue;
		const [path, id] = link.split('#');
		const target = path === '' ? file : `dist${path}`.replace(/\/$/, '/index.html');
		const found = pages.get(target) ?? existsSync(target);
		if (!found || (id && !found.includes?.(`id="${id}"`))) broken.add(`${file}: ${link}`);
	}
}
// Pagefind 1.6.0 crashes on CPUs without BMI2 and the build still exits 0, hence the override in
// package.json: https://github.com/Pagefind/pagefind/issues/1425
if (!existsSync('dist/pagefind/pagefind.js')) broken.add('dist/pagefind: the search index is missing');
if (pages.size === 0 || broken.size) {
	console.error([`${pages.size} pages, ${broken.size} problems`, ...broken].join('\n'));
	process.exit(1);
}
console.log(`${pages.size} pages, no broken links`);
