import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.ts';
import { and, eq } from 'drizzle-orm';
import { cat as CAT_TABLE } from '#lib/server/db/schema.ts';
import Sqids from 'sqids';

const sqids = new Sqids({
	minLength: 6
});

const getCat = async (id: string) => {
	const [series, number] = sqids.decode(id);
	if (series === undefined || number === undefined) {
		throw error(404, 'Not found');
	}
	const result = (
		await db
			.select()
			.from(CAT_TABLE)
			.where(and(eq(CAT_TABLE.series, series), eq(CAT_TABLE.number, number)))
	)[0];
	if (!result) {
		throw error(404, 'Not found');
	}
	return result;
};

const hasLocation = (o: any) => typeof o.latitude === 'number' && typeof o.longitude === 'number';
const canRelease = (cat: Cat) => !hasLocation(cat);
const catFromRow = (row: typeof CAT_TABLE.$inferSelect) => {
	const cat: Cat = {
		series: row.series,
		number: row.number,
		name: row.name,
		image: row.image,
		artistName: row.artistName ?? undefined,
		artistUrl: row.artistUrl ?? undefined
	};

	if (hasLocation(row)) {
		cat.latitude = row.latitude!;
		cat.longitude = row.longitude!;
	}
	return cat;
};

export const load: PageServerLoad = async ({ url, params }) => {
	const { id } = params;
	const secret = url.searchParams.get('s') ?? '';
	const result = await getCat(id);
	const wasFound = secret === result.secret;
	const cat = catFromRow(result);
	return { cat, wasFound, canRelease: canRelease(cat) };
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
		const result = await getCat(id);
		const cat = catFromRow(result);
		if (!canRelease(cat)) {
			error(401, 'Unauthorised');
		}
		console.log(`release the cat (${latitude}, ${longitude})!`);
		await db
			.update(CAT_TABLE)
			.set({
				latitude,
				longitude
			})
			.where(and(eq(CAT_TABLE.series, cat.series), eq(CAT_TABLE.number, cat.number)));
	}
};
