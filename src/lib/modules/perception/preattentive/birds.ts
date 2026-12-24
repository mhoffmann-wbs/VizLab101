// The four-library panel: the robins and redstarts of choosing/relationship, coloured and shaped by
// species (a redundant encoding: the grammar engine's shape channel). The engine gives the shapes in
// the order of the sorted species: REDST a circle, ROBIN a triangle.
import type { ChartSpec } from '#lib/gg/spec.ts';
import { spec as relationship } from '#lib/modules/choosing/relationship/birds.ts';

export const spec: ChartSpec = {
	...relationship,
	shape: { field: 'species', type: 'nominal' },
	title: 'Robins and redstarts by colour and shape'
};
