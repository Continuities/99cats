import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';
import { DATABASE_URL, DATABASE_TOKEN } from '$app/env/private';
import { building } from '$app/env';

if (!building && !DATABASE_URL) {
	throw new Error('DATABASE_URL is not set');
}

const client = createClient({
	url: building ? 'libsql://placeholder.invalid' : DATABASE_URL,
	authToken: DATABASE_TOKEN
});

export const db = drizzle(client, { schema });
