import { error } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { catFromForm, getCats, saveCat } from '#lib/server/db/cat.ts';
import * as m from '#lib/paraglide/messages.js';

const SERIES = 1;

export const load: PageServerLoad = async () => {
	const cats = await getCats(SERIES);
	const usedNumbers = new Set(cats.map((c) => c.number));
	const freeNumbers = Array(99)
		.fill(undefined)
		.map((_, i) => i + 1)
		.filter((n) => !usedNumbers.has(n));
	return {
		freeNumbers,
		series: SERIES
	};
};

export const actions = {
	default: async ({ request }) => {
		try {
			const data = await request.formData();
			const cat = catFromForm(data);
			await saveCat(cat);
			return { success: true, message: m.add_success({ number: cat.number }) };
		} catch (e) {
			console.error('Failed to upload cat', e);
			return { success: false, message: m.add_failure() };
		}
	}
} satisfies Actions;
