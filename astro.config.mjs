import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightOpenAPI, { openAPISidebarGroups } from 'starlight-openapi';
import { taggedSpec } from './spec.mjs';

export default defineConfig({
	site: 'https://fmtracker.github.io',
	base: '/docs',
	integrations: [
		starlight({
			title: 'FmTracker Docs',
			description: 'Guides and reference for the FmTracker API.',
			favicon: '/favicon.png',
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/fmtracker' }],
			customCss: [
				'@fontsource-variable/manrope',
				'@fontsource-variable/jetbrains-mono',
				'./src/styles/theme.css',
			],
			expressiveCode: {
				themes: ['github-dark-default', 'github-light-default'],
				defaultProps: { frame: 'none' },
				styleOverrides: {
					borderRadius: '8px',
					borderColor: 'var(--sl-color-hairline-light)',
					codeBackground: 'var(--fm-surface)',
					frames: { shadowColor: 'transparent' },
				},
			},
			plugins: [
				starlightOpenAPI([
					{
						base: 'api',
						schema: taggedSpec(),
						sidebar: { label: 'API reference', operations: { badges: true } },
					},
				]),
			],
			sidebar: [
				{
					label: 'Start here',
					items: [
						{ label: 'Overview', slug: 'index' },
						'quickstart',
						'authentication',
						'requests',
						'self-hosting',
					],
				},
				{
					label: 'Guides',
					items: [
						'guides/submit-plays',
						'guides/live-now-playing',
						'guides/sign-in-users',
						'guides/profiles-and-playlists',
						'guides/move-history',
						'guides/fix-history',
					],
				},
				{ label: 'Connect', items: ['connect/players', 'connect/lastfm', 'connect/libraries'] },
				...openAPISidebarGroups,
			],
		}),
	],
});
