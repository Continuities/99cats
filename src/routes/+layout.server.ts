import type { LayoutServerLoad } from './$types';
import { canSeeAllCats, canUpload } from '#lib/server/db/role.ts';
import { CURRENT_SERIES } from '$app/env/private';

export const load: LayoutServerLoad = async ({ locals, depends }) => {
	depends('app:user');
	return {
		user: locals.user,
		canUpload: await canUpload(locals.user?.id, Number(CURRENT_SERIES)),
		canSeeAllCats: await canSeeAllCats(locals.user?.id)
	};
};
