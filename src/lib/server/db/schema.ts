import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, real, check, primaryKey } from 'drizzle-orm/sqlite-core';

const randomSecret = () => crypto.getRandomValues(new Uint8Array(3)).toHex();

export const cat = sqliteTable(
	'cat',
	{
		series: integer('series').notNull(),
		number: integer('number').notNull(),
		secret: text('secret').$defaultFn(randomSecret),
		name: text('name').notNull(),
		image: text('image').notNull(),
		latitude: real('latitude'),
		longitude: real('longitude'),
		artistName: text('artist_name'),
		artistUrl: text('artist_url')
	},
	(t) => [
		primaryKey({ columns: [t.series, t.number] }),
		check('lat_check', sql`${t.latitude} >= -90.0 AND ${t.latitude} <= 90.0`),
		check('lon_check', sql`${t.longitude} >= -180.0 AND ${t.longitude} <= 180.0`)
	]
);

export * from './auth.schema';
