import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';

// femme's spec has no tags, and without them the sidebar is one list of every route.
const tags = {
	Accounts: /^\/v1\/(auth\/|me$|me\/(avatar|background|banner|password|theme|tokens))/,
	Scrobbling: /^\/v1\/(scrobbles|now-playing|me\/covers)/,
	'Users and statistics': /^\/v1\/users($|\/{username}($|\/(now-playing|scrobbles|stats|top)))/,
	Discovery: /^\/v1\/(charts|me\/(neighbours|recommendations)|users\/{username}\/(similarity|shared))/,
	Catalog: /^\/v1\/(search|artists|albums|tracks|genres|art)(\/|$)/,
	Social: /^\/v1\/(me\/(loves|following|pins|eras|badges)|shouts|users\/{username}\/(loves|shouts|followers|following|pins|eras|badges|milestones))/,
	Playlists: /^\/v1\/(me\/|users\/{username}\/)?playlists/,
	'Connected accounts': /^\/v1\/me\/connections/,
	'Export, import and corrections': /^\/v1\/me\/(export|imports|corrections)/,
	'Apps and OAuth': /^\/(oauth\/|v1\/(apps\/|me\/(apps|oauth|authorizations)))/,
	ListenBrainz: /^\/(1\/|webscrobbler$)/,
	'Last.fm': /^\/(2\.0\/|api\/auth\/|v1\/me\/lastfm)/,
	Admin: /^\/v1\/admin\//,
	Server: /^\/(healthz|openapi\.yaml|v1\/site)$/,
};

/** Writes openapi.yaml with a tag on every route and returns the path of the result. */
export function taggedSpec() {
	const spec = parse(readFileSync('openapi.yaml', 'utf8'));
	for (const [path, item] of Object.entries(spec.paths)) {
		const matches = Object.keys(tags).filter((tag) => tags[tag].test(path));
		if (matches.length !== 1) throw new Error(`${path} needs exactly one tag in spec.mjs, has: ${matches}`);
		for (const operation of Object.values(item)) operation.tags = matches;
	}
	spec.tags = Object.keys(tags).map((name) => ({ name }));
	spec.info.title = 'FmTracker API';
	spec.servers = [{ url: 'https://api.femme.elisiei.cc' }];
	mkdirSync('.astro', { recursive: true });
	writeFileSync('.astro/openapi.json', JSON.stringify(spec));
	return '.astro/openapi.json';
}
