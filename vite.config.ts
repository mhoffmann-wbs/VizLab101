import { mdsvex } from 'mdsvex';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';

/**
 * Code blocks in module content: plain text (token colours aren't styled anyway) in a `<pre>` that a
 * keyboard can focus, so a long line that scrolls sideways stays reachable (axe:
 * scrollable-region-focusable).
 */
function codeBlock(code: string, lang: string | null | undefined): string {
	const cls = lang ? ` class="language-${lang}"` : '';
	const html = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	return `<pre${cls} tabindex="0"><code${cls}>{@html ${JSON.stringify(html)}}</code></pre>`;
}

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ fallback: '404.html' }),
			paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` },
			prerender: {
				handleMissingId: 'warn',
				// Until the first module ships (Phase 2, PLAN.md) no link leads to a module page. Any
				// other route the crawler can't reach still fails the build.
				handleUnseenRoutes: ({ routes, message }) => {
					if (routes.some((r) => r !== '/[lang=lang]/[chapter]/[module]')) throw new Error(message);
				}
			},
			preprocess: [mdsvex({ extensions: ['.svx', '.md'], highlight: { highlighter: codeBlock } })],
			extensions: ['.svelte', '.svx', '.md']
		})
	],
	worker: { format: 'es' },
	test: {
		expect: { requireAssertions: true },
		// Module tests run real Python in subprocesses; with every file in parallel a single test can
		// take longer than vitest's default 5 s.
		testTimeout: 30_000,
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
