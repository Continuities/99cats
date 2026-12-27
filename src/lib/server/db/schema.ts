import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, real, check, primaryKey } from 'drizzle-orm/sqlite-core';
import { user } from './auth.schema';

const randomSecret = () => crypto.getRandomValues(new Uint8Array(3)).toHex();

export const cat = sqliteTable(
	'cat',
	{
		id: text('id').notNull().primaryKey(),
		series: integer('series').notNull(),
		number: integer('number').notNull(),
		secret: text('secret').$defaultFn(randomSecret),
		name: text('name').notNull(),
		image: text('image').notNull(),
		latitude: real('latitude'),
		longitude: real('longitude'),
		artistName: text('artist_name'),
		artistUrl: text('artist_url'),
		uploader: text('uploader').references(() => user.id),
		releaser: text('releaser').references(() => user.id)
	},
	(t) => [
		check('lat_check', sql`${t.latitude} >= -90.0 AND ${t.latitude} <= 90.0`),
		check('lon_check', sql`${t.longitude} >= -180.0 AND ${t.longitude} <= 180.0`)
	]
);

export const role = sqliteTable(
	'role',
	{
		user: text('user')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		series: integer('series'),
		role: text({ enum: ['admin', 'uploader'] })
	},
	(t) => [
		primaryKey({ name: 'user_role', columns: [t.user, t.role, t.series] }),
		check('uploader_check', sql`${t.role} != 'uploader' OR ${t.series} IS NOT NULL`),
		check('admin_check', sql`${t.role} != 'admin' OR ${t.series} IS NULL`)
	]
);

export const sighting = sqliteTable(
	'sighting',
	{
		user: text('user')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		cat: text('cat')
			.notNull()
			.references(() => cat.id, { onDelete: 'cascade' }),
		foundAt: integer('found_at', { mode: 'timestamp' })
			.notNull()
			.default(sql`(unixepoch())`)
	},
	(t) => [primaryKey({ name: 'user_cat', columns: [t.user, t.cat] })]
);

export * from './auth.schema';
