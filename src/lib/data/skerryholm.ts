import type { Cell, TableDef } from './types.ts';

/*
 * Skerryholm Bird Observatory: one year (2026) of ringing on a fictional North Sea island, the one
 * dataset of the app (PLAN.md → Dataset). Generated deterministically (seeded PRNG, one stream per
 * table, so tuning one table never shifts another), so the visuals, the CSVs and the tests agree.
 * Times are UTC. Every table stays at or below MAX_ROWS (5,000), the most Altair takes without
 * `MaxRowsError`, so every table can go into `alt.Chart(df)` as it is.
 *
 * Planted patterns for the EDA chapter (each one checked in data.test.ts):
 *  - Migration peaks by `strategy`: long-distance migrants peak in May and in late August /
 *    September, short-distance migrants in April and October; residents stay low all season.
 *  - A "fall" on FALL_DAY (2026-10-14): two days of easterly wind (12–13 October), then a calm,
 *    murky morning grounds the migrants. It is the busiest day of the year by far: an
 *    outlier day that is real, not an error. Easterlies lift migrant numbers on other days too.
 *  - `wing_mm` is bimodal across species (warblers, finches, chats ~50–100 mm; thrushes ~110–155
 *    mm) but unimodal within a species.
 *  - `mass_g` rises with `fat` (about 5 % per fat class) and over the day (birds feed; about 0.7 %
 *    per hour after sunrise).
 *  - Ringer HEAPING_RINGER rounds every wing length to 0 or 5: heaping, visible only in a fine
 *    histogram (1 mm bins).
 *  - DECIMAL_SLIPS: four masses typed without the decimal point (17.5 g → 175 g), and SWAPPED: one
 *    willow warbler with wing and mass swapped (wing 9.x mm, mass 6x g).
 *  - Effort: the garden net N01 is open longest, so it has the most captures; per 100 net-hours a
 *    reed net (EFFORT_LEADER) catches the most. Normalise first, then rank.
 *  - Nets close in strong wind (dune nets earlier) and heavy rain: no `effort` row that day.
 *  - Recoveries: a long-tailed `distance_km` (most within 1,000 km, a few from West Africa), from
 *    Norway in the north-east to the Gulf of Guinea in the south.
 */

export const YEAR = 2026;
/** Altair raises `MaxRowsError` above this many rows; every table stays at or below it. */
export const MAX_ROWS = 5000;
export const FALL_DAY = '2026-10-14';
export const EAST_WIND_DAYS = ['2026-10-12', '2026-10-13'];
export const HEAPING_RINGER = 'RS';
/** Ringing season: 15 March to 15 November. */
export const SEASON = { from: '2026-03-15', to: '2026-11-15' };

type Strategy = 'long-distance' | 'short-distance' | 'resident';
type Habitat = 'dune' | 'reed' | 'garden' | 'scrub';

/** mulberry32: a small seeded PRNG. */
function prng(seed: number): () => number {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function tools(seed: number) {
	const rand = prng(seed);
	const normal = (mean = 0, sd = 1) => {
		const u = 1 - rand();
		return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
	};
	const poisson = (lambda: number) => {
		if (lambda > 30) return Math.max(0, Math.round(normal(lambda, Math.sqrt(lambda))));
		const l = Math.exp(-lambda);
		let k = 0;
		let p = rand();
		while (p > l) {
			k++;
			p *= rand();
		}
		return k;
	};
	const pick = <T>(items: readonly T[], weights?: readonly number[]): T => {
		if (!weights) return items[Math.floor(rand() * items.length)];
		let r = rand() * weights.reduce((a, b) => a + b, 0);
		for (let i = 0; i < items.length; i++) if ((r -= weights[i]) < 0) return items[i];
		return items[items.length - 1];
	};
	return { rand, normal, poisson, pick };
}

const round = (x: number, digits = 0) => Math.round(x * 10 ** digits) / 10 ** digits;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const pad = (n: number) => String(n).padStart(2, '0');

const DAY_MS = 86_400_000;
const JAN1 = Date.UTC(YEAR, 0, 1);
/** Day of year (1 = 1 January) → 'YYYY-MM-DD' (also past the end of the year). */
export const dateOf = (doy: number) =>
	new Date(JAN1 + (doy - 1) * DAY_MS).toISOString().slice(0, 10);
/** 'YYYY-MM-DD' → day of year. */
export const doyOf = (date: string) => Math.round((Date.parse(date) - JAN1) / DAY_MS) + 1;
const SEASON_DAYS = { from: doyOf(SEASON.from), to: doyOf(SEASON.to) };
const FALL = doyOf(FALL_DAY);

/** Hours of daylight at 57° N (about 6.6 h at midwinter, 17.9 h at midsummer). */
const dayLength = (doy: number) => 12.25 + 5.65 * Math.sin((2 * Math.PI * (doy - 80)) / 365);
/** Sunrise in hours UTC (solar noon at 3.6° E is about 11:46 UTC). */
const sunrise = (doy: number) => 11.77 - dayLength(doy) / 2;

// ---------------------------------------------------------------- island and nets

const ORIGIN = { lat: 57.15, lon: 3.55 };
const KM_PER_DEG_LAT = 111.2;
const KM_PER_DEG_LON = 111.32 * Math.cos((ORIGIN.lat * Math.PI) / 180);
export const toLatLon = (x: number, y: number) => ({
	lat: round(ORIGIN.lat + y / KM_PER_DEG_LAT, 5),
	lon: round(ORIGIN.lon + x / KM_PER_DEG_LON, 5)
});
/** The observatory, at net N01 in its garden: where distances are measured from. */
export const STATION = toLatLon(1.55, 0.35);

/** The island's coastline in km from its south-west corner (x east, y north), closed ring. */
export const ISLAND_OUTLINE: [number, number][] = [
	[0.2, 0.3],
	[0.6, 0.05],
	[1.4, 0.0],
	[2.2, 0.15],
	[2.9, 0.3],
	[3.3, 0.65],
	[3.2, 1.05],
	[2.7, 1.35],
	[1.9, 1.45],
	[1.1, 1.4],
	[0.5, 1.2],
	[0.1, 0.85],
	[0.2, 0.3]
];

interface Net {
	id: string;
	habitat: Habitat;
	length: number;
	x: number;
	y: number;
	/** Birds per net-hour, relative (how well placed the net is). */
	catchiness: number;
}

const NETS: Net[] = [
	{ id: 'N01', habitat: 'garden', length: 18, x: 1.55, y: 0.35, catchiness: 0.85 },
	{ id: 'N02', habitat: 'garden', length: 12, x: 1.7, y: 0.3, catchiness: 0.8 },
	{ id: 'N03', habitat: 'garden', length: 12, x: 1.45, y: 0.45, catchiness: 0.7 },
	{ id: 'N04', habitat: 'dune', length: 18, x: 0.35, y: 0.55, catchiness: 0.9 },
	{ id: 'N05', habitat: 'dune', length: 18, x: 0.3, y: 0.85, catchiness: 0.8 },
	{ id: 'N06', habitat: 'dune', length: 12, x: 0.55, y: 1.1, catchiness: 0.7 },
	{ id: 'N07', habitat: 'reed', length: 18, x: 2.15, y: 0.75, catchiness: 2.6 },
	{ id: 'N08', habitat: 'reed', length: 18, x: 2.3, y: 0.85, catchiness: 4.2 },
	{ id: 'N09', habitat: 'reed', length: 12, x: 2.05, y: 0.9, catchiness: 2.2 },
	{ id: 'N10', habitat: 'scrub', length: 12, x: 2.75, y: 1.05, catchiness: 0.9 },
	{ id: 'N11', habitat: 'scrub', length: 18, x: 2.95, y: 0.75, catchiness: 1.0 },
	{ id: 'N12', habitat: 'scrub', length: 12, x: 1.4, y: 1.2, catchiness: 0.8 }
];
/** The net with the most captures per 100 net-hours (N01 has the most captures). */
export const EFFORT_LEADER = 'N08';

// ---------------------------------------------------------------- species

interface Species {
	code: string;
	name: string;
	scientific: string;
	family: string;
	strategy: Strategy;
	wing: [number, number];
	mass: [number, number];
	/** Relative number caught over the year. */
	abundance: number;
	/** Peak day of year of spring and autumn passage (null: no spring passage). */
	spring: number | null;
	autumn: number;
	/** Affinity for dune, reed, garden, scrub. */
	habitat: [number, number, number, number];
	/** Sexable in the hand by plumage. */
	sexed: boolean;
}

const WARBLER: Species['habitat'] = [0.2, 0.4, 1, 0.8];
const SYLVIA: Species['habitat'] = [0.3, 0.3, 1, 1];
const REEDBED: Species['habitat'] = [0.03, 1, 0.05, 0.05];
const THRUSH: Species['habitat'] = [0.5, 0.1, 1, 0.7];
const CHAT: Species['habitat'] = [0.2, 0.2, 1, 0.7];
const SKULKER: Species['habitat'] = [0.4, 0.5, 1, 0.9];
const FINCH: Species['habitat'] = [0.5, 0.1, 0.8, 0.6];
const TIT: Species['habitat'] = [0.1, 0.5, 1, 0.5];

const sp = (
	code: string,
	name: string,
	scientific: string,
	family: string,
	strategy: Strategy,
	wing: [number, number],
	mass: [number, number],
	abundance: number,
	spring: number | null,
	autumn: number,
	habitat: Species['habitat'],
	sexed = false
): Species => ({
	code,
	name,
	scientific,
	family,
	strategy,
	wing,
	mass,
	abundance,
	spring,
	autumn,
	habitat,
	sexed
});

// prettier-ignore
const SPECIES: Species[] = [
	sp('GOLDC', 'Goldcrest', 'Regulus regulus', 'Regulidae', 'short-distance', [51, 57], [5, 7], 10, 95, 285, WARBLER),
	sp('WREN', 'Wren', 'Troglodytes troglodytes', 'Troglodytidae', 'resident', [45, 52], [9, 11], 2, null, 200, SKULKER),
	sp('ROBIN', 'Robin', 'Erithacus rubecula', 'Muscicapidae', 'short-distance', [69, 77], [16, 20], 10, 100, 283, SKULKER),
	sp('DUNNO', 'Dunnock', 'Prunella modularis', 'Prunellidae', 'resident', [66, 73], [19, 22], 1.5, null, 200, SKULKER),
	sp('CHIFF', 'Common Chiffchaff', 'Phylloscopus collybita', 'Phylloscopidae', 'short-distance', [54, 64], [7, 9], 6, 105, 275, WARBLER),
	sp('WILWA', 'Willow Warbler', 'Phylloscopus trochilus', 'Phylloscopidae', 'long-distance', [62, 72], [8, 10], 7, 128, 235, WARBLER),
	sp('YEBWA', 'Yellow-browed Warbler', 'Phylloscopus inornatus', 'Phylloscopidae', 'long-distance', [52, 58], [5.5, 7], 1, null, 282, WARBLER),
	sp('BLACA', 'Blackcap', 'Sylvia atricapilla', 'Sylviidae', 'short-distance', [70, 79], [17, 21], 6, 118, 272, SYLVIA, true),
	sp('GARWA', 'Garden Warbler', 'Sylvia borin', 'Sylviidae', 'long-distance', [76, 84], [17, 22], 3, 138, 242, SYLVIA),
	sp('WHITE', 'Common Whitethroat', 'Curruca communis', 'Sylviidae', 'long-distance', [68, 77], [13, 17], 3, 133, 238, SYLVIA),
	sp('LESWH', 'Lesser Whitethroat', 'Curruca curruca', 'Sylviidae', 'long-distance', [61, 69], [10, 13], 2, 132, 240, SYLVIA),
	sp('SEDWA', 'Sedge Warbler', 'Acrocephalus schoenobaenus', 'Acrocephalidae', 'long-distance', [62, 70], [10, 13], 4, 130, 228, REEDBED),
	sp('REEWA', 'Reed Warbler', 'Acrocephalus scirpaceus', 'Acrocephalidae', 'long-distance', [62, 70], [10, 13], 3, 140, 235, REEDBED),
	sp('SPOFL', 'Spotted Flycatcher', 'Muscicapa striata', 'Muscicapidae', 'long-distance', [83, 91], [14, 18], 1.5, 142, 245, CHAT),
	sp('PIEFL', 'European Pied Flycatcher', 'Ficedula hypoleuca', 'Muscicapidae', 'long-distance', [75, 84], [11, 15], 2, 130, 242, CHAT, true),
	sp('REDST', 'Common Redstart', 'Phoenicurus phoenicurus', 'Muscicapidae', 'long-distance', [76, 84], [13, 17], 2, 128, 250, CHAT, true),
	sp('WHEAT', 'Northern Wheatear', 'Oenanthe oenanthe', 'Muscicapidae', 'long-distance', [92, 103], [22, 28], 1.5, 115, 250, [1, 0.03, 0.1, 0.2], true),
	sp('BLABI', 'Common Blackbird', 'Turdus merula', 'Turdidae', 'short-distance', [122, 138], [85, 110], 5, 90, 300, THRUSH, true),
	sp('SONTH', 'Song Thrush', 'Turdus philomelos', 'Turdidae', 'short-distance', [110, 122], [65, 85], 4, 95, 280, THRUSH),
	sp('REDWI', 'Redwing', 'Turdus iliacus', 'Turdidae', 'short-distance', [110, 122], [55, 75], 8, 100, 290, THRUSH),
	sp('FIELD', 'Fieldfare', 'Turdus pilaris', 'Turdidae', 'short-distance', [138, 155], [90, 120], 1.5, 105, 300, THRUSH),
	sp('CHAFF', 'Common Chaffinch', 'Fringilla coelebs', 'Fringillidae', 'short-distance', [82, 94], [20, 26], 3, 95, 285, FINCH, true),
	sp('BRAMB', 'Brambling', 'Fringilla montifringilla', 'Fringillidae', 'short-distance', [86, 97], [22, 28], 2.5, 115, 290, FINCH, true),
	sp('BLUTI', 'Blue Tit', 'Cyanistes caeruleus', 'Paridae', 'resident', [60, 68], [10, 12], 1, null, 200, TIT),
	sp('GRETI', 'Great Tit', 'Parus major', 'Paridae', 'resident', [70, 80], [16, 20], 0.8, null, 200, TIT, true)
];

const gauss = (x: number, mu: number, width: number) => Math.exp(-0.5 * ((x - mu) / width) ** 2);

/** Relative passage on a day: a spring peak, a bigger autumn peak (the year's young), or residents. */
function passage(s: Species, doy: number): number {
	if (s.strategy === 'resident') return 0.35 + 0.65 * gauss(doy, s.autumn, 25);
	const spring = s.spring === null ? 0 : gauss(doy, s.spring, 11);
	return spring + 2 * gauss(doy, s.autumn, s.strategy === 'long-distance' ? 14 : 12);
}

// ---------------------------------------------------------------- weather

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
const WIND_WEIGHTS = [0.08, 0.08, 0.09, 0.08, 0.1, 0.25, 0.2, 0.12];
const EASTERLY = new Set(['NE', 'E', 'SE']);

interface Weather {
	doy: number;
	wind: (typeof COMPASS)[number];
	windKn: number;
	temp: number;
	rain: number;
	visibility: number;
}

function generateWeather(): Weather[] {
	const { rand, normal, pick } = tools(1);
	const days: Weather[] = [];
	let wind: (typeof COMPASS)[number] = 'SW';
	let regimeLeft = 0;
	let speed = 15;
	let tempAnomaly = 0;
	for (let doy = 1; doy <= 365; doy++) {
		if (regimeLeft-- <= 0) {
			wind = pick(COMPASS, WIND_WEIGHTS);
			regimeLeft = 1 + Math.floor(rand() * 4);
		}
		const target = 13 + 5 * Math.cos((2 * Math.PI * (doy - 15)) / 365) + normal(0, 5);
		speed = 0.5 * speed + 0.5 * target;
		tempAnomaly = 0.7 * tempAnomaly + normal(0, 0.8);
		const wet = rand() < 0.42 + 0.1 * Math.cos((2 * Math.PI * (doy - 330)) / 365);
		const amount = -3.5 * Math.log(1 - rand());
		const day: Weather = {
			doy,
			wind,
			windKn: Math.max(1, Math.round(speed)),
			temp: round(9.5 - 5.8 * Math.cos((2 * Math.PI * (doy - 35)) / 365) + tempAnomaly, 1),
			rain: wet ? round(amount, 1) : 0,
			visibility: Math.round(wet ? 4 + rand() * 12 : 15 + rand() * 30)
		};
		// The fall: south-east, then two days of easterly wind, then a calm, murky morning.
		if (doy === FALL - 3) Object.assign(day, { wind: 'SE', windKn: 14 });
		if (doy === FALL - 2) Object.assign(day, { wind: 'E', windKn: 18, rain: 0, visibility: 20 });
		if (doy === FALL - 1) Object.assign(day, { wind: 'E', windKn: 16, rain: 0.4, visibility: 9 });
		if (doy === FALL) Object.assign(day, { wind: 'E', windKn: 6, rain: 1.6, visibility: 3 });
		if (doy === FALL + 1) Object.assign(day, { wind: 'NE', windKn: 9, rain: 0, visibility: 12 });
		if (doy === FALL + 2) {
			wind = 'W';
			regimeLeft = 3;
			Object.assign(day, { wind });
		}
		days.push(day);
	}
	return days;
}

// ---------------------------------------------------------------- effort

interface Effort {
	doy: number;
	net: Net;
	hours: number;
}

/** Whether a net opens: not in strong wind (dune nets are exposed) or heavy rain. */
const netOpen = (net: Net, w: Weather) =>
	w.windKn <= (net.habitat === 'dune' ? 20 : 25) && w.rain <= 10;

function generateEffort(weather: Weather[]): Effort[] {
	const { normal } = tools(2);
	const out: Effort[] = [];
	for (let doy = SEASON_DAYS.from; doy <= SEASON_DAYS.to; doy++) {
		const w = weather[doy - 1];
		for (const net of NETS) {
			// Draw for every slot, open or not, so one closed net never shifts the rest.
			const jitter = normal(0, 0.8);
			if (!netOpen(net, w)) continue;
			// The reed nets stand in water: only from mid-April to the end of September.
			if (net.habitat === 'reed' && (doy < doyOf('2026-04-15') || doy > doyOf('2026-09-30')))
				continue;
			const full = net.id === 'N01' ? 11 : net.habitat === 'garden' ? 8 : 5;
			let hours = Math.min(full + jitter, dayLength(doy) - 1);
			if (w.rain > 3) hours /= 2;
			hours = round(clamp(hours, 1, 14) * 2) / 2;
			out.push({ doy, net, hours });
		}
	}
	return out;
}

// ---------------------------------------------------------------- captures

const RINGERS: { id: string; from: string; to: string }[] = [
	{ id: 'AK', from: '2026-03-15', to: '2026-11-15' },
	{ id: 'JM', from: '2026-03-15', to: '2026-06-30' },
	{ id: 'EB', from: '2026-05-01', to: '2026-09-30' },
	{ id: 'LT', from: '2026-07-01', to: '2026-11-15' },
	{ id: HEAPING_RINGER, from: '2026-08-15', to: '2026-10-31' }
];

/** Captures per (net-hour × catchiness × habitat affinity × abundance × passage), tuned so the year stays under MAX_ROWS. */
const SCALE = 0.0112;

interface Bird {
	ring: string;
	species: Species;
	doy: number;
	wing: number;
	lean: number;
	age: 'first-year' | 'adult';
	sex: 'M' | 'F' | null;
}

interface Capture {
	id: number;
	bird: Bird;
	at: string;
	doy: number;
	net: Net;
	recapture: boolean;
	ringer: string;
	wing: number;
	mass: number;
	fat: number;
}

function boost(s: Species, doy: number, weather: Weather[]): number {
	if (s.strategy === 'resident') return 1;
	if (doy === FALL && s.strategy === 'short-distance') return 10;
	if (doy === FALL && s.code === 'YEBWA') return 10;
	if (doy === FALL + 1 && s.strategy === 'short-distance') return 4;
	const before = weather[doy - 2];
	if (EASTERLY.has(before.wind)) return 1.6;
	if (before.windKn > 20 && ['W', 'SW', 'NW'].includes(before.wind)) return 0.6;
	return 1;
}

function meanFat(s: Species, doy: number): number {
	if (doy === FALL || doy === FALL + 1) return 0.6; // exhausted after the crossing
	const autumn = doy > 182;
	if (s.strategy === 'long-distance') return autumn ? 3 : 2.2;
	if (s.strategy === 'short-distance') return autumn ? 2 : 1.5;
	return 1;
}

function generateCaptures(weather: Weather[], effort: Effort[]): Capture[] {
	const { rand, normal, poisson, pick } = tools(3);
	// 1. How many of each species in each net on each day, and when.
	const events: { doy: number; net: Net; s: Species; hour: number }[] = [];
	for (const e of effort) {
		for (const s of SPECIES) {
			const hi = { dune: 0, reed: 1, garden: 2, scrub: 3 }[e.net.habitat];
			const lambda =
				SCALE *
				e.hours *
				e.net.catchiness *
				s.habitat[hi] *
				s.abundance *
				passage(s, e.doy) *
				boost(s, e.doy, weather);
			const n = poisson(lambda);
			// Most birds are caught early: the net-round hour, weighted towards dawn.
			for (let i = 0; i < n; i++)
				events.push({ doy: e.doy, net: e.net, s, hour: e.hours * rand() ** 1.6 });
		}
	}
	const at = (doy: number, hour: number) => {
		const minutes = Math.floor((sunrise(doy) + hour) * 60);
		return `${dateOf(doy)} ${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00`;
	};
	const timed = events
		.map((e) => ({ ...e, at: at(e.doy, e.hour) }))
		.sort((a, b) => a.at.localeCompare(b.at) || a.net.id.localeCompare(b.net.id));

	// 2. Ring each new bird; some are birds ringed earlier (recaptures).
	const birds = new Map<string, Bird[]>();
	const captures: Capture[] = [];
	let rings = 0;
	for (const e of timed) {
		const s = e.s;
		const earlier = (birds.get(s.code) ?? []).filter(
			(b) => b.doy < e.doy && (s.strategy === 'resident' || e.doy - b.doy <= 12)
		);
		const pRecapture = s.strategy === 'resident' ? 0.4 : 0.08;
		const draw = rand();
		let bird: Bird;
		let recapture = false;
		if (earlier.length > 0 && draw < pRecapture) {
			bird = pick(earlier);
			recapture = true;
		} else {
			const young = e.doy > 182 ? (s.strategy === 'resident' ? 0.65 : 0.78) : 0.45;
			const age = rand() < young ? 'first-year' : 'adult';
			const sex = s.sexed ? (rand() < 0.5 ? 'M' : 'F') : null;
			const mid = (s.wing[0] + s.wing[1]) / 2;
			const sd = (s.wing[1] - s.wing[0]) / 5;
			const wing = normal(
				mid +
					(sex === 'M' ? 0.3 : sex === 'F' ? -0.3 : 0) * sd -
					(age === 'first-year' ? 0.3 : 0) * sd,
				sd
			);
			const lean = (s.mass[0] + 0.2 * (s.mass[1] - s.mass[0])) * (wing / mid) ** 2;
			bird = {
				ring: `SK${String(++rings).padStart(5, '0')}`,
				species: s,
				doy: e.doy,
				wing,
				lean,
				age,
				sex
			};
			birds.set(s.code, [...(birds.get(s.code) ?? []), bird]);
		}
		const ringer = pick(RINGERS.filter((r) => doyOf(r.from) <= e.doy && e.doy <= doyOf(r.to))).id;
		const measured = bird.wing + normal(0, 0.6);
		const wing = ringer === HEAPING_RINGER ? Math.round(measured / 5) * 5 : Math.round(measured);
		const fat = clamp(Math.round(normal(meanFat(s, e.doy), 1.2)), 0, 8);
		const hourOfDay = Number(e.at.slice(11, 13)) + Number(e.at.slice(14, 16)) / 60;
		const sinceSunrise = Math.max(0, hourOfDay - sunrise(e.doy));
		const mass = round(
			bird.lean * (1 + 0.05 * fat) * (1 + 0.007 * sinceSunrise) * (1 + normal(0, 0.025)),
			1
		);
		captures.push({
			id: captures.length + 1,
			bird,
			at: e.at,
			doy: e.doy,
			net: e.net,
			recapture,
			ringer,
			wing,
			mass,
			fat
		});
	}
	return captures;
}

// ---------------------------------------------------------------- recoveries

interface Place {
	lat: number;
	lon: number;
	/** Relative chance of a find there (near places are found more often). */
	w: number;
}

const p = (lat: number, lon: number, w = 1): Place => ({ lat, lon, w });
/** South-west of the island: Britain, the Low Countries, France, Iberia. */
const SOUTH_WEST = [
	p(59.5, -1.6, 2), p(56.2, -2.6, 3), p(53.6, 0.1, 3), p(52.9, 1.0, 2), p(50.5, -2.4, 1.5),
	p(53.1, 4.8, 3), p(51.3, 3.2, 2), p(48.3, -4.3, 1), p(45.6, -1.1, 0.8), p(40.4, -3.7, 0.5),
	p(37.4, -6.0, 0.5), p(38.7, -9.1, 0.4)
]; // prettier-ignore
/** North-east: where the migrants breed. */
const NORTH_EAST = [
	p(59.3, 4.9, 3), p(60.4, 5.3, 2), p(58.1, 6.6, 3), p(63.4, 10.4, 1), p(57.7, 12.0, 1.5),
	p(55.4, 12.8, 1), p(56.2, 16.4, 1), p(60.2, 24.9, 0.5), p(57.7, 10.6, 2), p(55.6, 8.1, 1.5)
]; // prettier-ignore
const IBERIA_MAGHREB = [p(43.3, -2.0, 2), p(40.4, -3.7, 1.5), p(37.4, -6.0, 1.5), p(36.1, -5.4, 2), p(30.4, -9.6, 1), p(31.1, -4.0, 0.8)]; // prettier-ignore
const WEST_AFRICA = [p(16.4, -16.3, 1), p(14.7, -17.4, 1), p(13.45, -16.6, 1), p(14.5, -4.2, 0.6), p(5.6, -0.2, 0.4)]; // prettier-ignore

/** Great-circle distance in km. */
export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
	const rad = Math.PI / 180;
	const dLat = (b.lat - a.lat) * rad;
	const dLon = (b.lon - a.lon) * rad;
	const h =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
	return 2 * 6371 * Math.asin(Math.sqrt(h));
}

interface Recovery {
	ring: string;
	found: string;
	lat: number;
	lon: number;
	km: number;
	days: number;
	how: string;
}

function generateRecoveries(captures: Capture[]): Recovery[] {
	const { rand, pick } = tools(4);
	type Kind = 'sw' | 'ne' | 'south' | 'africa' | 'home';
	const quota: Record<Kind, number> = { sw: 22, ne: 16, south: 7, africa: 5, home: 10 };
	const firsts = captures.filter((c) => !c.recapture);
	const out: Recovery[] = [];
	const used = new Set<string>();
	while (out.length < 60) {
		const c = pick(firsts);
		if (used.has(c.bird.ring)) continue;
		const s = c.bird.species;
		const autumn = c.doy > 182;
		let kind: Kind;
		if (s.strategy === 'resident') kind = 'home';
		else if (s.strategy === 'short-distance') kind = autumn ? 'sw' : 'ne';
		else if (!autumn) kind = 'ne';
		else kind = rand() < 0.55 ? 'south' : 'africa';
		if (quota[kind] === 0) continue;
		quota[kind]--;
		used.add(c.bird.ring);
		let place: Place;
		let days: number;
		let how: string;
		const hows = (names: string[], weights: number[]) => pick(names, weights);
		if (kind === 'home') {
			place = p(STATION.lat + (rand() - 0.5) * 0.03, STATION.lon + (rand() - 0.5) * 0.05);
			days = 20 + Math.floor(rand() * 400);
			how = hows(['cat', 'found dead', 'window'], [4, 3, 3]);
		} else {
			const places = { sw: SOUTH_WEST, ne: NORTH_EAST, south: IBERIA_MAGHREB, africa: WEST_AFRICA }[
				kind
			];
			place = pick(
				places,
				places.map((x) => x.w)
			);
			place = p(place.lat + (rand() - 0.5) * 0.3, place.lon + (rand() - 0.5) * 0.5);
			// North-east finds in autumn are next spring's breeders; spring ones the same spring.
			days =
				kind === 'sw'
					? 3 + Math.floor(rand() ** 1.5 * 150)
					: kind === 'ne'
						? autumn || rand() < 0.4
							? 330 + Math.floor(rand() * 60)
							: 3 + Math.floor(rand() * 40)
						: kind === 'south'
							? 8 + Math.floor(rand() * 50)
							: 60 + Math.floor(rand() * 150);
			how =
				kind === 'south' || kind === 'africa'
					? hows(['ringer', 'found dead', 'shot', 'trapped'], [4, 3, 2, 1])
					: hows(['ringer', 'found dead', 'window', 'cat', 'road'], [12, 3, 2, 2, 1]);
		}
		out.push({
			ring: c.bird.ring,
			found: dateOf(c.doy + days),
			lat: round(place.lat, 4),
			lon: round(place.lon, 4),
			km: Math.round(distanceKm(STATION, place)),
			days,
			how
		});
	}
	return out.sort((a, b) => a.ring.localeCompare(b.ring));
}

// ---------------------------------------------------------------- planted errors

function plantErrors(captures: Capture[]) {
	// Decimal slips: small birds, the same positions every build.
	const small = captures.filter((c) => !c.recapture && c.bird.species.mass[1] < 30);
	const slips = [0.1, 0.3, 0.55, 0.8].map((f) => small[Math.floor(f * small.length)]);
	for (const c of slips) c.mass = round(c.mass * 10, 0);
	const swapped = captures.find(
		(c) =>
			c.doy > 230 && c.bird.species.code === 'WILWA' && !c.recapture && c.ringer !== HEAPING_RINGER
	)!;
	[swapped.wing, swapped.mass] = [swapped.mass, swapped.wing];
	return { slips: slips.map((c) => c.id), swapped: swapped.id };
}

// ---------------------------------------------------------------- tables

const weather = generateWeather();
const effort = generateEffort(weather);
const captures = generateCaptures(weather, effort);
const errors = plantErrors(captures);
const recoveries = generateRecoveries(captures);

/** `capture_id`s of the four masses typed without their decimal point. */
export const DECIMAL_SLIPS: number[] = errors.slips;
/** `capture_id` of the willow warbler whose wing and mass were swapped. */
export const SWAPPED: number = errors.swapped;

const species: TableDef = {
	name: 'species',
	description: {
		en: 'The 25 species ringed on Skerryholm, with their migration strategy and the usual wing length range.',
		de: 'Die 25 auf Skerryholm beringten Arten mit Zugstrategie und üblicher Flügellänge.'
	},
	primaryKey: ['code'],
	columns: [
		{ name: 'code', type: 'text' },
		{ name: 'name', type: 'text' },
		{ name: 'scientific', type: 'text' },
		{ name: 'family', type: 'text' },
		{ name: 'strategy', type: 'text' },
		{ name: 'wing_min', type: 'int' },
		{ name: 'wing_max', type: 'int' }
	],
	rows: SPECIES.map((s) => [s.code, s.name, s.scientific, s.family, s.strategy, ...s.wing])
};

const nets: TableDef = {
	name: 'nets',
	description: {
		en: 'The 12 mist nets: habitat, length and position (km from the island’s south-west corner, and latitude/longitude).',
		de: 'Die 12 Japannetze: Lebensraum, Länge und Lage (km von der Südwestecke der Insel sowie Breite/Länge).'
	},
	primaryKey: ['net_id'],
	columns: [
		{ name: 'net_id', type: 'text' },
		{ name: 'habitat', type: 'text' },
		{ name: 'length_m', type: 'int' },
		{ name: 'x_km', type: 'float' },
		{ name: 'y_km', type: 'float' },
		{ name: 'lat', type: 'float' },
		{ name: 'lon', type: 'float' }
	],
	rows: NETS.map((n) => {
		const { lat, lon } = toLatLon(n.x, n.y);
		return [n.id, n.habitat, n.length, n.x, n.y, lat, lon];
	})
};

const capturesTable: TableDef = {
	name: 'captures',
	description: {
		en: 'Every bird caught in 2026: one row per capture. A ring seen again is a recapture.',
		de: 'Jeder 2026 gefangene Vogel: eine Zeile pro Fang. Ein wieder gefangener Ring ist ein Wiederfang.'
	},
	primaryKey: ['capture_id'],
	columns: [
		{ name: 'capture_id', type: 'int' },
		{ name: 'ring', type: 'text' },
		{ name: 'species', type: 'text', references: 'species.code' },
		{ name: 'caught_at', type: 'timestamp' },
		{ name: 'net_id', type: 'text', references: 'nets.net_id' },
		{ name: 'age', type: 'text' },
		{ name: 'sex', type: 'text' },
		{ name: 'wing_mm', type: 'float' },
		{ name: 'mass_g', type: 'float' },
		{ name: 'fat', type: 'int' },
		{ name: 'ringer', type: 'text' },
		{ name: 'recapture', type: 'bool' }
	],
	rows: captures.map((c): Cell[] => [
		c.id,
		c.bird.ring,
		c.bird.species.code,
		c.at,
		c.net.id,
		c.bird.age,
		c.bird.sex,
		c.wing,
		c.mass,
		c.fat,
		c.ringer,
		c.recapture
	])
};

const effortTable: TableDef = {
	name: 'effort',
	description: {
		en: 'Hours each net was open on each day of the season. A net that stayed closed (wind, rain) has no row.',
		de: 'Stunden, die jedes Netz an jedem Tag der Saison offen war. Ein geschlossenes Netz (Wind, Regen) hat keine Zeile.'
	},
	primaryKey: ['date', 'net_id'],
	columns: [
		{ name: 'date', type: 'date', references: 'weather.date' },
		{ name: 'net_id', type: 'text', references: 'nets.net_id' },
		{ name: 'net_hours', type: 'float' }
	],
	rows: effort.map((e) => [dateOf(e.doy), e.net.id, e.hours])
};

const weatherTable: TableDef = {
	name: 'weather',
	description: {
		en: 'Daily weather at the observatory in 2026: wind direction and speed, temperature, rain and visibility.',
		de: 'Tägliches Wetter an der Station 2026: Windrichtung und -stärke, Temperatur, Regen und Sicht.'
	},
	primaryKey: ['date'],
	columns: [
		{ name: 'date', type: 'date' },
		{ name: 'wind_dir', type: 'text' },
		{ name: 'wind_kn', type: 'int' },
		{ name: 'temp_c', type: 'float' },
		{ name: 'rain_mm', type: 'float' },
		{ name: 'visibility_km', type: 'int' }
	],
	rows: weather.map((w) => [dateOf(w.doy), w.wind, w.windKn, w.temp, w.rain, w.visibility])
};

const recoveriesTable: TableDef = {
	name: 'recoveries',
	description: {
		en: 'Birds ringed on Skerryholm and found again elsewhere: where, when, how far and how.',
		de: 'Auf Skerryholm beringte Vögel, die anderswo wiedergefunden wurden: wo, wann, wie weit und wie.'
	},
	primaryKey: ['ring'],
	columns: [
		{ name: 'ring', type: 'text', references: 'captures.ring' },
		{ name: 'found_on', type: 'date' },
		{ name: 'lat', type: 'float' },
		{ name: 'lon', type: 'float' },
		{ name: 'distance_km', type: 'int' },
		{ name: 'days', type: 'int' },
		{ name: 'how', type: 'text' }
	],
	rows: recoveries.map((r) => [r.ring, r.found, r.lat, r.lon, r.km, r.days, r.how])
};

/** All six tables, in the order the CSVs are listed. */
export const skerryholm: TableDef[] = [
	species,
	nets,
	capturesTable,
	effortTable,
	weatherTable,
	recoveriesTable
];
