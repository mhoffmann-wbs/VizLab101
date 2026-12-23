import type { Localized } from '#lib/i18n/langs.ts';

export interface Chapter {
	id: string;
	number: number;
	title: Localized;
	summary: Localized;
}

/** Chapter order here is the order in navigation and on the start page. Numbered from 0. */
export const chapters: Chapter[] = [
	{
		id: 'why-look',
		number: 0,
		title: { en: 'Why look', de: 'Warum hinschauen' },
		summary: {
			en: 'Summary statistics can agree while the data disagrees. A first look shows what the numbers hide.',
			de: 'Kennzahlen können übereinstimmen, während die Daten es nicht tun. Ein erster Blick zeigt, was die Zahlen verbergen.'
		}
	},
	{
		id: 'choosing',
		number: 1,
		title: { en: 'Choosing a chart', de: 'Das passende Diagramm' },
		summary: {
			en: 'Start from the question: comparison, distribution, relationship, composition or change over time.',
			de: 'Beginne bei der Frage: Vergleich, Verteilung, Zusammenhang, Zusammensetzung oder Verlauf.'
		}
	},
	{
		id: 'perception',
		number: 2,
		title: { en: 'Perception & encodings', de: 'Wahrnehmung & Kodierung' },
		summary: {
			en: 'Why position beats length, length beats angle, and what to do when points pile up.',
			de: 'Warum Position besser als Länge und Länge besser als Winkel ist, und was hilft, wenn sich Punkte stapeln.'
		}
	},
	{
		id: 'colour',
		number: 3,
		title: { en: 'Colour & accessibility', de: 'Farbe & Barrierefreiheit' },
		summary: {
			en: 'Categorical, sequential and diverging palettes, and charts that work for every reader.',
			de: 'Kategoriale, sequenzielle und divergierende Paletten, und Diagramme, die für alle funktionieren.'
		}
	},
	{
		id: 'grammar',
		number: 4,
		title: { en: 'Grammar of graphics', de: 'Grammatik der Grafik' },
		summary: {
			en: 'Data, encodings, marks, scales and facets: the parts every chart is built from.',
			de: 'Daten, Kodierungen, Marks, Skalen und Facetten: die Teile, aus denen jedes Diagramm besteht.'
		}
	},
	{
		id: 'matplotlib',
		number: 5,
		title: { en: 'matplotlib anatomy', de: 'Aufbau von matplotlib' },
		summary: {
			en: 'Figure, Axes and artists: the object model under every matplotlib and seaborn chart.',
			de: 'Figure, Axes und Artists: das Objektmodell unter jedem matplotlib- und seaborn-Diagramm.'
		}
	},
	{
		id: 'seaborn',
		number: 6,
		title: { en: 'seaborn', de: 'seaborn' },
		summary: {
			en: 'Statistical charts from a DataFrame in one call: distributions, categories, relationships, facets.',
			de: 'Statistische Diagramme aus einem DataFrame mit einem Aufruf: Verteilungen, Kategorien, Zusammenhänge, Facetten.'
		}
	},
	{
		id: 'interactive',
		number: 7,
		title: { en: 'Interactive charts', de: 'Interaktive Diagramme' },
		summary: {
			en: 'Hover, zoom and linked selections with plotly and Altair, and when interactivity helps.',
			de: 'Hover, Zoom und verknüpfte Auswahl mit plotly und Altair, und wann Interaktivität hilft.'
		}
	},
	{
		id: 'eda',
		number: 8,
		title: { en: 'Guided EDA', de: 'Geführte explorative Analyse' },
		summary: {
			en: 'One dataset, step by step: one variable, two, many, time and place, then the questions they raise.',
			de: 'Ein Datensatz, Schritt für Schritt: eine Variable, zwei, viele, Zeit und Ort, dann die Fragen, die sie aufwerfen.'
		}
	},
	{
		id: 'story',
		number: 9,
		title: { en: 'From chart to story', de: 'Vom Diagramm zur Geschichte' },
		summary: {
			en: 'Titles that state the finding, less clutter, annotations and highlights that guide the eye.',
			de: 'Titel, die die Aussage nennen, weniger Ballast, Anmerkungen und Hervorhebungen, die den Blick führen.'
		}
	},
	{
		id: 'honest',
		number: 10,
		title: { en: 'Honest charts', de: 'Ehrliche Diagramme' },
		summary: {
			en: 'Truncated axes, dual axes, unnormalised counts and other ways a correct chart can mislead.',
			de: 'Abgeschnittene Achsen, doppelte Achsen, nicht normierte Zählungen und andere Wege, wie ein korrektes Diagramm täuschen kann.'
		}
	}
];
