// Six jobs at the observatory, each with the form that serves it best: a static chart, an
// interactive one, or no chart at all but a table. The rule behind the answers: interaction helps
// when the reader's question isn't known in advance (exploring, looking up one's own row, many
// readers with many questions); a static chart wins when you know the message, when the medium has
// no pointer (paper, slide, email), and when the reader has to compare states side by side (an
// animation leaves the comparison to memory). The numbers the texts give are pinned in
// when-interactive-helps.test.ts.
import type { Lang } from '#lib/i18n/langs.ts';

export const FORMS = ['static', 'interactive', 'table'] as const;
export type Form = (typeof FORMS)[number];

export interface Job {
	id: string;
	best: Form;
	/** A form that works too, with a cost the feedback names. */
	ok?: Form;
	/** The module that shows the form at work (`chapter/slug`). */
	link: string;
	text: Record<Lang, { job: string; why: string; ok?: string }>;
}

export const JOBS: Job[] = [
	{
		id: 'fix-five',
		best: 'table',
		ok: 'interactive',
		link: 'interactive/hover-and-tooltips',
		text: {
			en: {
				job: 'Correct the five impossible entries in the ringing log.',
				why: 'The chart told you there are five. To fix them you need their rows, all at once: captures[(captures.wing_mm < 100) & (captures.mass_g > 50)] prints ring, time and ringer of all five.',
				ok: 'Hover labels with ring and time find them too, but one point at a time, and you copy each by hand.'
			},
			de: {
				job: 'Die fünf unmöglichen Einträge im Beringungsprotokoll korrigieren.',
				why: 'Das Diagramm hat dir gesagt, dass es fünf sind. Um sie zu korrigieren, brauchst du ihre Zeilen, alle auf einmal: captures[(captures.wing_mm < 100) & (captures.mass_g > 50)] gibt Ring, Zeit und Beringer aller fünf aus.',
				ok: 'Hover-Labels mit Ring und Zeit finden sie auch, aber Punkt für Punkt, und du schreibst jeden von Hand ab.'
			}
		}
	},
	{
		id: 'council',
		best: 'static',
		link: 'choosing/change-over-time',
		text: {
			en: {
				job: 'Show the island council how the season went, in the printed annual report.',
				why: 'Paper has no pointer. What the chart says has to be on the page: the finding in the title, the peaks labelled.'
			},
			de: {
				job: 'Dem Inselrat im gedruckten Jahresbericht zeigen, wie die Saison lief.',
				why: 'Papier hat keinen Mauszeiger. Was das Diagramm sagt, muss auf der Seite stehen: der Befund im Titel, die Gipfel beschriftet.'
			}
		}
	},
	{
		id: 'months',
		best: 'static',
		ok: 'interactive',
		link: 'interactive/plotly-facets-animation',
		text: {
			en: {
				job: 'Compare the wing–mass clouds of the nine months, March to November.',
				why: 'Nine small panels side by side: the eye compares them at once. An animation shows one month at a time and leaves the comparison to memory.',
				ok: 'An animation shows each month, but you compare a frame with your memory of the last one, and plotly’s keeps March’s axes and traces.'
			},
			de: {
				job: 'Die Wolken aus Flügel und Masse der neun Monate vergleichen, März bis November.',
				why: 'Neun kleine Felder nebeneinander: Das Auge vergleicht sie auf einen Blick. Eine Animation zeigt einen Monat nach dem anderen und überlässt den Vergleich dem Gedächtnis.',
				ok: 'Eine Animation zeigt jeden Monat, aber du vergleichst ein Bild mit deiner Erinnerung an das letzte, und die von plotly behält die Achsen und Traces des März.'
			}
		}
	},
	{
		id: 'thrushes',
		best: 'interactive',
		link: 'interactive/altair-selections',
		text: {
			en: {
				job: 'Find out which days brought October’s thrushes, and what else came with them.',
				why: 'You don’t know the days yet. Brush a stretch of days and watch the birds below: each brush answers a new question without a new chart.'
			},
			de: {
				job: 'Herausfinden, welche Tage die Drosseln des Oktobers brachten und was mit ihnen kam.',
				why: 'Du kennst die Tage noch nicht. Markier ein paar Tage und sieh dir die Vögel darunter an: Jede Markierung beantwortet eine neue Frage, ohne neues Diagramm.'
			}
		}
	},
	{
		id: 'volunteers',
		best: 'interactive',
		ok: 'table',
		link: 'interactive/plotly-express',
		text: {
			en: {
				job: 'Let the volunteers find their own birds on the observatory’s website.',
				why: 'Many readers, each with a question of their own (my ring, my day, my species). A static chart answers one question for everyone; hover labels and a legend that hides species let each reader ask theirs.',
				ok: 'A searchable table finds one ring, but not where that bird sits among the others.'
			},
			de: {
				job: 'Die Freiwilligen auf der Website der Station ihre eigenen Vögel finden lassen.',
				why: 'Viele Leser, jeder mit seiner eigenen Frage (mein Ring, mein Tag, meine Art). Ein statisches Diagramm beantwortet eine Frage für alle; Hover-Labels und eine Legende, die Arten ausblendet, lassen jeden seine stellen.',
				ok: 'Eine durchsuchbare Tabelle findet einen Ring, aber nicht, wo dieser Vogel zwischen den anderen liegt.'
			}
		}
	},
	{
		id: 'slide',
		best: 'static',
		link: 'interactive/altair-selections',
		text: {
			en: {
				job: 'One slide for the ringing group’s meeting: the fall of 14 October, 286 birds in one day.',
				why: 'A slide is read in seconds, from across the room, and nobody hovers on a projector. One chart, the day marked and labelled with its 286 birds.'
			},
			de: {
				job: 'Eine Folie für das Treffen der Beringungsgruppe: der Einfall vom 14. Oktober, 286 Vögel an einem Tag.',
				why: 'Eine Folie wird in Sekunden gelesen, quer durch den Raum, und auf einem Beamer fährt niemand mit der Maus. Ein Diagramm, der Tag markiert und mit seinen 286 Vögeln beschriftet.'
			}
		}
	}
];

export type Verdict = 'best' | 'ok' | 'no';

export const verdict = (job: Job, form: Form): Verdict =>
	form === job.best ? 'best' : form === job.ok ? 'ok' : 'no';
