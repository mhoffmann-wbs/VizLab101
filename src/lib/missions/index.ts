// All missions in play order: chapter order, then the order in each chapter file.
import { chapters } from '#lib/modules/chapters.ts';
import choosing from './choosing.ts';
import colour from './colour.ts';
import eda from './eda.ts';
import grammar from './grammar.ts';
import honest from './honest.ts';
import interactive from './interactive.ts';
import matplotlib from './matplotlib.ts';
import perception from './perception.ts';
import seaborn from './seaborn.ts';
import story from './story.ts';
import type { Mission } from './types.ts';
import whyLook from './why-look.ts';

export type { Goal, Mission } from './types.ts';

const all: Mission[] = [
	...whyLook,
	...choosing,
	...perception,
	...colour,
	...grammar,
	...matplotlib,
	...seaborn,
	...interactive,
	...eda,
	...story,
	...honest
];

export const missions: Mission[] = chapters.flatMap((c) => all.filter((m) => m.chapter === c.id));

export function getMission(id: string): Mission | undefined {
	return missions.find((m) => m.id === id);
}

export function missionsOf(chapter: string): Mission[] {
	return missions.filter((m) => m.chapter === chapter);
}
