import { canRelease, findCat, getCat, releaseCat } from '#lib/server/db/cat.ts';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { auth } from '#lib/server/auth.js';
import type { User } from 'better-auth';

const createAnonymousIfNeeded = async (user?: User): Promise<User> => {
	if (user) {
		return user;
	}
	const data = await auth.api.signInAnonymous();
	return data.user;
};

export const load: PageServerLoad = async ({ locals, url, params }) => {
	const { id } = params;
	const providedSecret = url.searchParams.get('s') ?? '';
	try {
		const [cat, secret] = await getCat(id);
		const posterScanned = providedSecret === secret;
		if (posterScanned) {
			const user = await createAnonymousIfNeeded(locals.user);
			const { rowsAffected } = await findCat(cat.id, user.id);
			if (rowsAffected > 0) {
				cat.sightings += 1;
			}
		}
		return { cat, posterScanned, canRelease: canRelease(cat) };
	} catch (e) {
		error(404, 'Not found');
	}
};

export const actions = {
	release: async ({ locals, params, request }) => {
		const { id } = params;
		const { user } = locals;
		const data = await request.formData();
		const latitude = Number(data.get('latitude')?.valueOf());
		const longitude = Number(data.get('longitude')?.valueOf());
		if (isNaN(latitude) || isNaN(longitude)) {
			error(400, 'Invalid');
		}
		const [cat] = await getCat(id);

		if (!canRelease(cat)) {
			error(401, 'Unauthorised');
		}
		await releaseCat(cat, { latitude, longitude }, user?.id);
	}
};
