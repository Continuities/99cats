import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.ts';
import { eq } from 'drizzle-orm';
import { cat as CAT_TABLE } from '#lib/server/db/schema.ts';

export const load: PageServerLoad = async ({ url, params }) => {
	const { id } = params;
	const secret = url.searchParams.get('s') ?? '';
	const result = (await db.select().from(CAT_TABLE).where(eq(CAT_TABLE.id, id)))[0];
	if (!result) {
		error(404, 'Not found');
	}

	const wasFound = secret === result.secret;

	const cat: Cat = {
		id: result.id,
		series: result.series,
		number: result.number,
		name: result.name,
		image: result.image,
		latitude: result.latitude,
		longitude: result.longitude
	};

	return { cat, wasFound };
};
