// Pins every number content.{en,de}.md and the lesson state: the 72 cells (against the engine's render
// and the snippet run in .venv), what each text rule does to them, the four-library panel (codegen +
// crosscheck, text colours included) and what the TryThis edits do. plotly.js's text colours are
// computed here by its rule (lib/viz/contrast.ts); the module's browser check compared them with the
// labels plotly.js draws.
import { describe, expect, it } from 'vitest';
import { codegen, LIBRARIES } from '#lib/gg/codegen/index.ts';
import { crosscheck } from '#lib/gg/crosscheck.ts';
import { hasVenvPython, runSnippet } from '#lib/python/testing.ts';
import {
	BLACK_WHITE_SWITCH,
	TEXT_RULES,
	contrastRatio,
	switchLuminance,
	textColor,
	type TextRule
} from '#lib/viz/contrast.ts';
import examples from './examples.ts';
import { CELLS, MONTHS, NETS, RANGE, labelColor, ratio, spec, summary } from './cells.ts';

const at = (net: string, month: string) => CELLS.find((c) => c.net === net && c.month === month)!;
const r2 = (v: number) => Math.round(v * 100) / 100;

describe('the cells', () => {
	it('12 nets × April–September, every cell has birds: 1 to 169', () => {
		expect(NETS).toHaveLength(12);
		expect(MONTHS).toEqual(['4', '5', '6', '7', '8', '9']);
		expect(CELLS).toHaveLength(72);
		expect(RANGE).toEqual([1, 169]);
		expect(at('N04', '7').value).toBe(1);
		expect(at('N01', '9').value).toBe(169);
		expect([at('N01', '4'), at('N01', '5'), at('N02', '4')].map((c) => c.value)).toEqual([
			118, 74, 97
		]);
	});
});

describe('the text rules', () => {
	const row = (rule: TextRule) => {
		const s = summary(rule);
		return {
			dark: CELLS.filter((c) => labelColor(c, rule) !== '#ffffff').length,
			below: s.belowText,
			belowLarge: s.belowLarge,
			worst: `${s.worst.net}/${s.worst.month}=${s.worst.value}`,
			ratio: r2(s.worstRatio)
		};
	};

	it('black: 59 of 72 below 4.5:1, the single bird of N04 in July at 1.38:1', () => {
		expect(row('black')).toEqual({
			dark: 72,
			below: 59,
			belowLarge: 53,
			worst: 'N04/7=1',
			ratio: 1.38
		});
	});

	it('white: 12 below 4.5:1, the 169 birds of N01 in September at 1.26:1', () => {
		expect(row('white')).toEqual({
			dark: 0,
			below: 12,
			belowLarge: 8,
			worst: 'N01/9=169',
			ratio: 1.26
		});
	});

	it('seaborn: four dark grey labels; eight below 4.5:1, four below 3:1, N01 in April at 2.37:1', () => {
		expect(row('seaborn')).toEqual({
			dark: 4,
			below: 8,
			belowLarge: 4,
			worst: 'N01/4=118',
			ratio: 2.37
		});
		expect(labelColor(at('N01', '4'), 'seaborn')).toBe('#ffffff');
		// the cells that keep white where black would contrast more
		const late = CELLS.filter(
			(c) => labelColor(c, 'seaborn') === '#ffffff' && labelColor(c, 'best') === '#000000'
		);
		expect(late).toHaveLength(9);
	});

	it('plotly: nine below 4.5:1, none below 3:1, N02 in April at 3.19:1', () => {
		expect(row('plotly')).toEqual({
			dark: 8,
			below: 9,
			belowLarge: 0,
			worst: 'N02/4=97',
			ratio: 3.19
		});
		// the cells plotly.js writes in #444 when it draws the plotly panel (read off the page's SVG)
		expect(
			CELLS.filter((c) => labelColor(c, 'plotly') === '#444444')
				.map((c) => `${c.net}/${c.month}`)
				.sort()
		).toEqual(['N01/4', 'N01/9', 'N02/9', 'N03/9', 'N07/9', 'N08/5', 'N08/8', 'N08/9']);
		// white and #444 contrast equally at luminance 0.286, both 3.12:1
		const l = switchLuminance('plotly')!;
		expect(Math.round(l * 1000) / 1000).toBe(0.286);
		expect(r2(1.05 / (l + 0.05))).toBe(3.12);
	});

	it('black or white: 13 black labels, none below 4.5:1; closest N01 in May (74, black) at 4.60:1', () => {
		expect(row('best')).toEqual({
			dark: 13,
			below: 0,
			belowLarge: 0,
			worst: 'N01/5=74',
			ratio: 4.6
		});
		expect(ratio(at('N01', '5'), 'best').toFixed(2)).toBe('4.60');
		expect(labelColor(at('N01', '5'), 'best')).toBe('#000000');
	});

	it('the better of black and white reaches √21 ≈ 4.58:1 on any colour', () => {
		expect(Math.round(BLACK_WHITE_SWITCH * 1000) / 1000).toBe(0.179);
		let worst = Infinity;
		for (let r = 0; r < 256; r += 5)
			for (let g = 0; g < 256; g += 5)
				for (let b = 0; b < 256; b += 5) {
					const bg = [r, g, b].map((v) => v / 255) as [number, number, number];
					worst = Math.min(worst, contrastRatio(bg, textColor('best', bg)));
				}
		expect(worst).toBeGreaterThanOrEqual(Math.sqrt(21) - 0.01);
		expect(r2(Math.sqrt(21))).toBe(4.58);
	});

	it('no label shows 4.50:1 while below 4.5:1 (the lesson rounds to two decimals)', () => {
		for (const rule of TEXT_RULES)
			for (const c of CELLS) {
				const r = ratio(c, rule);
				expect(r < 4.5 && r2(r) >= 4.5, `${rule} ${c.net}/${c.month}`).toBe(false);
			}
	});

	it('every rule is in the lesson', () => {
		expect(TEXT_RULES).toEqual(['black', 'white', 'seaborn', 'plotly', 'best']);
	});
});

describe('the four-library panel', () => {
	it.each(LIBRARIES)('%s: the snippet is what the grammar engine writes for spec', (lib) => {
		const g = codegen(spec, lib);
		expect(g.ok && g.code).toBe(examples.libraries[lib]);
	});
});

crosscheck('contrast-and-labels: captures per net and month, every cell labelled', { spec });

describe.skipIf(!hasVenvPython())('the panels, run in .venv', () => {
	const strip = (code: string) => code.replace('plt.show()', '');
	/** What a matplotlib/seaborn panel prints and writes: each text's net, month, text and colour. */
	function run(code: string, axes = 'ax') {
		const out = runSnippet(`${strip(code)}
import json
from matplotlib.colors import to_hex
_ax = ${axes}
_rows, _cols = [t.get_text() for t in _ax.get_yticklabels()], [t.get_text() for t in _ax.get_xticklabels()]
print(json.dumps([[_rows[round(t.get_position()[1] - (0.5 if _ax.collections else 0))], _cols[round(t.get_position()[0] - (0.5 if _ax.collections else 0))], t.get_text(), to_hex(t.get_color())] for t in _ax.texts]))`);
		const lines = out.trim().split('\n');
		return { printed: lines.slice(0, -1), texts: JSON.parse(lines.at(-1)!) as string[][] };
	}
	const expected = (rule: TextRule) =>
		CELLS.map((c) => [c.net, c.month, String(c.value), labelColor(c, rule)]).sort();

	it('the first panel: what each choice leaves below 4.5:1, and every label in the better colour', () => {
		const { printed, texts } = run(examples.contrast);
		expect(printed).toEqual([
			'black: 59 of 72 labels below 4.5:1, worst 1.38:1',
			'white: 12 of 72 labels below 4.5:1, worst 1.26:1',
			'the better one: 0 of 72 labels below 4.5:1, worst 4.60:1'
		]);
		expect(texts.sort()).toEqual(expected('best'));
	});

	it('the seaborn panel: seaborn’s own rule, dark grey on four cells', () => {
		const { texts } = run(examples.libraries.seaborn);
		expect(texts.sort()).toEqual(expected('seaborn'));
	});

	it('TryThis: magma moves the failures, the better of the two still leaves none', () => {
		const code = examples.contrast.replace('cmap="viridis"', 'cmap="magma"');
		expect(code).not.toBe(examples.contrast);
		const { printed } = run(code);
		expect(printed).toEqual([
			'black: 63 of 72 labels below 4.5:1, worst 1.00:1',
			'white: 9 of 72 labels below 4.5:1, worst 1.05:1',
			'the better one: 0 of 72 labels below 4.5:1, worst 4.80:1'
		]);
	});

	it('TryThis: without fmt="d" seaborn writes 118 as 1.2e+02', () => {
		const code = examples.libraries.seaborn.replace(', fmt="d"', '');
		expect(code).not.toBe(examples.libraries.seaborn);
		const { texts } = run(code);
		expect(texts.find((t) => t[0] === 'N01' && t[1] === '4')![2]).toBe('1.2e+02');
	});

	it('TryThis: annot_kws={"color": "black"} replaces seaborn’s rule on every cell', () => {
		const code = examples.libraries.seaborn.replace(
			'fmt="d"',
			'fmt="d", annot_kws={"color": "black"}'
		);
		expect(code).not.toBe(examples.libraries.seaborn);
		const { texts } = run(code);
		expect(texts.map((t) => t[3])).toEqual(Array(72).fill('#000000'));
	});
});
