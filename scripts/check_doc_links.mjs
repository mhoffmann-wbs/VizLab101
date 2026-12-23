// Checks every docs link the app can build (needs the network; not part of CI):
//   node scripts/check_doc_links.mjs
// For each library in src/lib/docs/: every API page exists, every `#anchor` is an id on its page, and
// every guide page exists with the title we show. Run it after adding names.

import { libDocs } from '../src/lib/docs/index.ts';

const pages = new Map(); // url → Promise<{ status, html }>
function fetchPage(url) {
	if (!pages.has(url))
		pages.set(
			url,
			fetch(url, { redirect: 'follow' }).then(async (res) => ({
				status: res.status,
				html: res.ok ? await res.text() : ''
			}))
		);
	return pages.get(url);
}

const decode = (s) =>
	s
		.replace(/&amp;/g, '&')
		.replace(/&#39;|&#x27;/g, "'")
		.replace(/&quot;/g, '"')
		.replace(/<[^>]+>/g, '')
		.replace(/\s+/g, ' ')
		.trim();

const checks = [];
for (const [lib, docs] of Object.entries(libDocs)) {
	for (const api of docs.apis) checks.push({ lib, kind: 'api', url: docs.apiUrl(api) });
	for (const [guide, { title }] of Object.entries(docs.guides))
		checks.push({ lib, kind: 'guide', url: docs.guideUrl(guide), title });
}

let failed = 0;
const results = await Promise.all(
	checks.map(async (c) => {
		const [page, anchor] = c.url.split('#');
		const { status, html } = await fetchPage(page);
		if (status !== 200) return `${status} ${c.url}`;
		if (anchor && !html.includes(`id="${anchor}"`)) return `no anchor #${anchor} on ${page}`;
		if (c.title) {
			// The guide's title is its <h1> (the <title> adds the site name).
			const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
			const found = h1 ? decode(h1[1]).replace(/[#¶]$/, '').trim() : '(no h1)';
			if (found !== c.title) return `title "${c.title}" ≠ page "${found}" at ${c.url}`;
		}
		return null;
	})
);
for (const r of results)
	if (r) {
		failed++;
		console.log(r);
	}
console.log(`${checks.length - failed} ok, ${failed} broken`);
process.exit(failed ? 1 : 0);
