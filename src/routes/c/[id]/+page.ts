import { getCat } from '#lib/clowder.js';
import { browser } from '$app/env';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ data, params }) => {
	const isNewFind = browser ? !(await getCat(params.id)) : false;
	return {
		...data,
		isNewFind
	};
};
