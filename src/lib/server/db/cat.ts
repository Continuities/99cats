import Sqids from 'sqids';
import { cat as CAT } from './schema';
import { db } from '.';
import { eq } from 'drizzle-orm';
import { hasLocation } from '#lib/utils.ts';

const sqids = new Sqids({
	minLength: 6
});

export const getId = (cat: { series: number; number: number }): string =>
	sqids.encode([cat.series, cat.number]);
export const randomSecret = () => crypto.getRandomValues(new Uint8Array(3)).toHex();

export const getCat = async (id: string): Promise<[Cat, string]> => {
	const result = (await db.select().from(CAT).where(eq(CAT.id, id)))[0];
	if (!result) {
		throw new Error('Not found');
	}
	return [catFromRow(result), result.secret ?? ''];
};

export const getAllCats = async (): Promise<Cat[]> => {
	const result = await db.select().from(CAT);
	return result.map(catFromRow);
};

export const saveCat = async (cat: Cat) => db.insert(CAT).values(cat);

export const canRelease = (cat: Cat) => !hasLocation(cat);

export const releaseCat = async (cat: Cat, { latitude, longitude }: CatLocation) => {
	await db
		.update(CAT)
		.set({
			latitude,
			longitude
		})
		.where(eq(CAT.id, cat.id));
};

export const getCats = async (series: number): Promise<Cat[]> => {
	const result = await db.select().from(CAT).where(eq(CAT.series, series));
	return result.map(catFromRow);
};

const catFromRow = (row: typeof CAT.$inferSelect) => {
	const cat: Cat = {
		id: row.id,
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
