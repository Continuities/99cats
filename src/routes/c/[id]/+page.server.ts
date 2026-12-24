import { canRelease, getCat, releaseCat } from '#lib/server/db/cat.ts';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, params }) => {
	const { id } = params;
	const providedSecret = url.searchParams.get('s') ?? '';
	try {
		const [cat, secret] = await getCat(id);
		const wasFound = providedSecret === secret;
		return { cat, wasFound, canRelease: canRelease(cat) };
	} catch (e) {
		error(404, 'Not found');
	}
};

export const actions = {
	release: async ({ params, request }) => {
		const { id } = params;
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
		await releaseCat(cat, { latitude, longitude });
		console.log(`release the cat (${latitude}, ${longitude})!`);
	}
};
