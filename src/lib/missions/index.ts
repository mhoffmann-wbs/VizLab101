// All missions in play order: chapter order, then the order in each chapter file.
import { chapters } from '#lib/modules/chapters.ts';
import choosing from './choosing.ts';
import type { Mission } from './types.ts';

export type { Goal, Mission } from './types.ts';

const all: Mission[] = [...choosing];

export const missions: Mission[] = chapters.flatMap((c) => all.filter((m) => m.chapter === c.id));

export function getMission(id: string): Mission | undefined {
	return missions.find((m) => m.id === id);
}

export function missionsOf(chapter: string): Mission[] {
	return missions.filter((m) => m.chapter === chapter);
}
