import { error } from '@sveltejs/kit';
import { langs } from '#lib/i18n/langs.ts';
import { cases, getCase } from '#lib/doctor/cases.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () =>
	langs.flatMap((lang) => cases.map((c) => ({ lang, id: c.id })));

export const load: PageLoad = ({ params }) => {
	const doctorCase = getCase(params.id);
	if (!doctorCase) error(404);
	return { doctorCase, next: cases[cases.indexOf(doctorCase) + 1] };
};
