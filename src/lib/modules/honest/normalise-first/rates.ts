// The 12 nets ranked four ways: by captures, per day open, per 100 net-hours and per 1,000 metre-hours
// (net-hours times the net's length in metres). Each denominator corrects for one more way the nets
// differ: the reed nets are up 165 days, the others 240; the garden nets are open longer each day
// (N01 9.6 hours on average, most others about 4.6); a net is 12 or 18 m long. Each ranking answers a
// different question, and the busiest net by count is not the best one by any rate. What survives
// every denominator (the three dune nets last) is a finding; what flips is a choice.
// normalise-first.test.ts pins every number against pandas in .venv.
import type { Localized } from '#lib/i18n/langs.ts';
import { column } from '#lib/data/index.ts';

export const MEASURES = ['captures', 'per_day', 'per_100h', 'per_1000mh'] as const;
export type Measure = (typeof MEASURES)[number];

export const HABITATS = ['dune', 'reed', 'garden', 'scrub'] as const;
export type Habitat = (typeof HABITATS)[number];
export const HABITAT_LABEL: Record<Habitat, Localized> = {
	dune: { en: 'dune', de: 'Düne' },
	reed: { en: 'reed', de: 'Schilf' },
	garden: { en: 'garden', de: 'Garten' },
	scrub: { en: 'scrub', de: 'Gebüsch' }
};

export interface Net {
	id: string;
	habitat: Habitat;
	length: number;
	captures: number;
	/** Days the net was open (rows in `effort`). */
	days: number;
	hours: number;
	per_day: number;
	per_100h: number;
	per_1000mh: number;
}

const count = <K>(keys: K[], weights?: number[]) => {
	const m = new Map<K, number>();
	keys.forEach((k, i) => m.set(k, (m.get(k) ?? 0) + (weights ? weights[i] : 1)));
	return m;
};

export const NETS: Net[] = (() => {
	const caught = count(column('captures', 'net_id') as string[]);
	const effortNets = column('effort', 'net_id') as string[];
	const days = count(effortNets);
	const hours = count(effortNets, column('effort', 'net_hours') as number[]);
	const ids = column('nets', 'net_id') as string[];
	const habitats = column('nets', 'habitat') as Habitat[];
	const lengths = column('nets', 'length_m') as number[];
	return ids.map((id, i) => {
		const c = caught.get(id)!;
		const h = hours.get(id)!;
		return {
			id,
			habitat: habitats[i],
			length: lengths[i],
			captures: c,
			days: days.get(id)!,
			hours: h,
			per_day: c / days.get(id)!,
			per_100h: (100 * c) / h,
			per_1000mh: (1000 * c) / (h * lengths[i])
		};
	});
})();

export const byId = (id: string) => NETS.find((n) => n.id === id)!;

/** The nets from the highest to the lowest by `m` (ties keep net order, as never happens here). */
export const ranking = (m: Measure): Net[] => [...NETS].sort((a, b) => b[m] - a[m]);

/** A net's place by `m`, 1 = the highest. */
export const rank = (m: Measure, id: string) => ranking(m).findIndex((n) => n.id === id) + 1;

/** Mean net-hours per day open. */
export const hoursPerDay = (n: Net) => n.hours / n.days;
