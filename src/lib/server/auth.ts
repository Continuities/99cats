import { ORIGIN, BETTER_AUTH_SECRET } from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { passkey } from '@better-auth/passkey';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { db } from '#lib/server/db/index.ts';
import { role } from './db/schema';
import { building } from '$app/env';
import { APIError } from 'better-auth';

const normaliseUsername = (username: string | null | undefined) => username?.trim() ?? '';
const emailFromUsername = (username: string) => `${username}@users.invalid`;

export const auth = betterAuth({
	baseURL: building ? 'https://origin.invalid' : ORIGIN,
	secret: building ? 'secret.invalid' : BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: 'sqlite' }),
	emailAndPassword: { enabled: true },
	plugins: [
		passkey({
			registration: {
				requireSession: false,
				resolveUser: async ({ ctx, context }) => {
					// context is a string username
					const username = normaliseUsername(context);
					if (username.length === 0) {
						throw new APIError('BAD_REQUEST', { message: 'Invalid username' });
					}
					const existing = await ctx.context.internalAdapter.findUserByEmail(
						emailFromUsername(username)
					);
					if (existing) {
						throw new APIError('CONFLICT', { message: 'Username unavailable' });
					}
					const isFirst = (await ctx.context.internalAdapter.countTotalUsers()) === 0;
					const user = await ctx.context.internalAdapter.createUser(
						{
							name: username,
							email: emailFromUsername(username),
							emailVerified: false
						},
						{ method: 'passkey' }
					);
					if (isFirst) {
						await db.insert(role).values({
							user: user.id,
							role: 'admin'
						});
					}
					return { id: user.id, name: user.name };
				}
			}
		}),
		sveltekitCookies(getRequestEvent) // make sure this is the last plugin in the array
	]
});
