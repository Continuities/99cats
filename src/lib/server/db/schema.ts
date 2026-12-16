import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, real, unique, check } from 'drizzle-orm/sqlite-core';

export const cat = sqliteTable(
	'cat',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		secret: text('secret').$defaultFn(() => crypto.randomUUID()),
		name: text('name').notNull(),
		image: text('image').notNull(),
		number: integer('number').notNull(),
		series: text('series')
			.notNull()
			.$defaultFn(() => crypto.randomUUID()),
		latitude: real('latitude').notNull(),
		longitude: real('longitude').notNull(),
		artistName: text('artist_name'),
		artistUrl: text('artist_url')
	},
	(t) => [
		unique().on(t.series, t.number),
		check('lat_check', sql`${t.latitude} >= -90.0 AND ${t.latitude} <= 90.0`),
		check('lon_check', sql`${t.longitude} >= -180.0 AND ${t.longitude} <= 180.0`)
	]
);

export * from './auth.schema';
