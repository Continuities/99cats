import Sqids from 'sqids';
import { cat as CAT } from './schema';
import { db } from '.';
import { eq } from 'drizzle-orm';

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

export const saveCat = async (cat: Cat) => db.insert(CAT).values(cat);

export const hasLocation = (o: any) =>
	typeof o.latitude === 'number' && typeof o.longitude === 'number';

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

const nullifyEmpty = (s: string | undefined) => ((s ?? '').length === 0 ? undefined : s);
export const catFromForm = (form: FormData): Cat => {
	const series = form.get('series');
	const number = form.get('number');
	const name = form.get('name');
	const image = form.get('image');
	const artist = form.get('artist');
	const artistUrl = form.get('artist_url');

	console.log(form);

	for (const field of [series, number, name, image, artist]) {
		if (field === null) {
			throw new Error('Invalid form data');
		}
	}

	return {
		id: getId({ series: Number(series!.valueOf()), number: Number(number!.valueOf()) }),
		series: Number(series!.valueOf()),
		number: Number(number!.valueOf()),
		name: name!.toString(),
		image: image!.toString(),
		artistName: artist!.toString(),
		artistUrl: nullifyEmpty(artistUrl?.toString())
	};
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
