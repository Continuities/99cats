import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getFoundCats } from '#lib/server/db/cat.ts';
import { CURRENT_SERIES } from '$app/env/private';

export const load: PageServerLoad = async ({ locals }) => {
	const { user } = locals;
	const cats = !user ? [] : await getFoundCats(Number(CURRENT_SERIES), user.id);
	return {
		cats
	};
};
