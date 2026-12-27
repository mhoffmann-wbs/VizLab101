import { describe, expect, it } from 'vitest';
import { langs } from '#lib/i18n/langs.ts';
import { docMembers, usedMembers } from '#lib/docs/index.ts';
import { chapters } from './chapters.ts';
import { loadContent, modules } from './registry.ts';

// Every string in a module's examples.ts / python.ts is Python code the module shows.
const snippetFiles = import.meta.glob<Record<string, unknown>>('./*/*/{examples,python}.ts', {
	eager: true
});
const contentSources = import.meta.glob<string>('./*/*/content.*.md', {
	eager: true,
	query: '?raw',
	import: 'default'
});
const lessonSources = import.meta.glob<string>('./*/*/Lesson.svelte', {
	eager: true,
	query: '?raw',
	import: 'default'
});
function strings(value: unknown): string[] {
	if (typeof value === 'string') return [value];
	if (typeof value === 'function') return [];
	if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
	return [];
}

describe('module registry', () => {
	it('has unique chapter ids numbered 0..n-1', () => {
		expect(new Set(chapters.map((c) => c.id)).size).toBe(chapters.length);
		expect(chapters.map((c) => c.number)).toEqual(chapters.map((_, i) => i));
	});

	it('finds at least one module', () => {
		expect(modules.length).toBeGreaterThan(0);
	});

	it('has content in every language for every module', async () => {
		const missing: string[] = [];
		for (const m of modules)
			for (const lang of langs)
				await loadContent(m, lang).catch(() => missing.push(`${m.chapter}/${m.slug} (${lang})`));
		expect(missing).toEqual([]);
	}, 60_000); // compiles every module; slow on CI

	it('links the docs for every call in a module’s code', () => {
		const missing: string[] = [];
		for (const m of modules) {
			expect(m.docs.length, `${m.chapter}/${m.slug} has no docs`).toBeGreaterThan(0);
			const documented = new Set(m.docs.flatMap(docMembers));
			const code = Object.entries(snippetFiles)
				.filter(([path]) => path.startsWith(`./${m.chapter}/${m.slug}/`))
				.flatMap(([, mod]) => strings(mod));
			for (const name of new Set(code.flatMap(usedMembers)))
				if (!documented.has(name)) missing.push(`${m.chapter}/${m.slug} uses ${name}`);
		}
		// All at once, so one run lists every missing link.
		expect(missing, 'calls without a docs link').toEqual([]);
	});

	it('never starts a content line with an inline DocLink (mdsvex would break the paragraph there)', () => {
		const bad = Object.entries(contentSources).flatMap(([path, text]) =>
			text
				.split('\n')
				.filter((line) => /^\s*(?:[-*] |\d+\. )?<DocLink/.test(line))
				.map((line) => `${path}: ${line}`)
		);
		expect(bad).toEqual([]);
	});

	it('keys every lesson panel whose code changes, so the panel shows the code of the current state', () => {
		// PythonPanel copies its code once (the reader may edit it); a new state needs a new panel.
		const unkeyed: string[] = [];
		for (const [path, src] of Object.entries(lessonSources)) {
			const lines = src.split('\n');
			lines.forEach((line, i) => {
				const m = line.match(/<PythonPanel\s+(?:code=\{([^}]+)\}|\{code\})/);
				if (!m) return;
				const prev =
					lines
						.slice(0, i)
						.reverse()
						.find((l) => l.trim()) ?? '';
				if (!prev.trim().startsWith('{#key')) unkeyed.push(`${path}:${i + 1}`);
			});
		}
		expect(unkeyed, 'PythonPanel outside {#key …}').toEqual([]);
	});
});
