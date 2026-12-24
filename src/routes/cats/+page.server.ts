import { canSeeAllCats } from '#lib/server/db/role.ts';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getAllCats } from '#lib/server/db/cat.ts';

export const load: PageServerLoad = async ({ locals }) => {
	if (!(await canSeeAllCats(locals.user?.id))) {
		error(401, 'Unauthorised');
	}
	const cats = await getAllCats();
	return { cats };
};
