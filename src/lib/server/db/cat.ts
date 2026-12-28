import Sqids from 'sqids';
import { cat as CAT, sighting as SIGHTING } from './schema';
import { db } from '.';
import { count, and, eq, getTableColumns, inArray, sql } from 'drizzle-orm';
import { hasLocation } from '#lib/utils.ts';

const sqids = new Sqids({
	minLength: 6
});

export const getId = (cat: { series: number; number: number }): string =>
	sqids.encode([cat.series, cat.number]);
export const randomSecret = () => crypto.getRandomValues(new Uint8Array(3)).toHex();

export const getCat = async (id: string): Promise<[Cat, string]> => {
	const result = (
		await db
			.select({ ...getTableColumns(CAT), sightings: count(SIGHTING.user) })
			.from(CAT)
			.leftJoin(SIGHTING, eq(SIGHTING.cat, CAT.id))
			.where(eq(CAT.id, id))
			.groupBy(CAT.id)
	)[0];
	if (!result) {
		throw new Error('Not found');
	}
	return [catFromRow(result), result.secret ?? ''];
};

export const getAllCats = async (): Promise<Cat[]> => {
	const result = await db
		.select({ ...getTableColumns(CAT), sightings: count(SIGHTING.user) })
		.from(CAT)
		.leftJoin(SIGHTING, eq(SIGHTING.cat, CAT.id))
		.groupBy(CAT.id);
	return result.map(catFromRow);
};

export const saveCat = async (cat: Cat) => db.insert(CAT).values(cat);

export const canRelease = (cat: Cat) => !hasLocation(cat);

export const releaseCat = async (
	cat: Cat,
	{ latitude, longitude }: CatLocation,
	releaser?: string
) => {
	await db
		.update(CAT)
		.set({
			latitude,
			longitude,
			releaser
		})
		.where(eq(CAT.id, cat.id));
};

export const findCat = async (cat: string, user: string) =>
	await db
		.insert(SIGHTING)
		.values({
			cat,
			user
		})
		.onConflictDoNothing();

export const assignSightings = async (fromUser: string, toUser: string) => {
	await db.run(sql`
		UPDATE OR IGNORE ${SIGHTING}
		SET user = ${toUser}
		WHERE user = ${fromUser}
	`);
};

export const assignReleased = async (fromUser: string, toUser: string) => {
	await db
		.update(CAT)
		.set({
			releaser: toUser
		})
		.where(eq(CAT.releaser, fromUser));
};

export const getCats = async (series: number): Promise<Cat[]> => {
	const result = await db
		.select({ ...getTableColumns(CAT), sightings: count(SIGHTING.user) })
		.from(CAT)
		.leftJoin(SIGHTING, eq(SIGHTING.cat, CAT.id))
		.where(eq(CAT.series, series))
		.groupBy(CAT.id);
	return result.map(catFromRow);
};

export const getFoundCats = async (series: number, user: string): Promise<Cat[]> => {
	const foundByUser = db
		.select({ cat: SIGHTING.cat })
		.from(SIGHTING)
		.where(eq(SIGHTING.user, user));

	const result = await db
		.select({ ...getTableColumns(CAT), sightings: count(SIGHTING.user) })
		.from(CAT)
		.leftJoin(SIGHTING, eq(SIGHTING.cat, CAT.id))
		.where(and(eq(CAT.series, series), inArray(CAT.id, foundByUser)))
		.groupBy(CAT.id);

	return result.map(catFromRow);
};

const catFromRow = (row: typeof CAT.$inferSelect & { sightings: number }) => {
	const cat: Cat = {
		id: row.id,
		series: row.series,
		number: row.number,
		name: row.name,
		image: row.image,
		artistName: row.artistName ?? undefined,
		artistUrl: row.artistUrl ?? undefined,
		sightings: row.sightings ?? 0
	};

	if (hasLocation(row)) {
		cat.latitude = row.latitude!;
		cat.longitude = row.longitude!;
	}
	return cat;
};
