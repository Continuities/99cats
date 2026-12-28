import { ORIGIN, BETTER_AUTH_SECRET } from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { passkey } from '@better-auth/passkey';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { db } from '#lib/server/db/index.ts';
import { role } from './db/schema';
import { building } from '$app/env';
import { APIError, type Account, type User } from 'better-auth';
import { anonymous } from 'better-auth/plugins';
import { assignReleased, assignSightings } from './db/cat';
import { createAuthMiddleware, getSessionFromCtx } from 'better-auth/api';
import { adminNeeded } from './db/role';

const normaliseUsername = (username: string | null | undefined) => username?.trim() ?? '';
const emailFromUsername = (username: string) => `${username}@users.invalid`;

export const auth = betterAuth({
	appName: '99cats',
	baseURL: building ? 'https://origin.invalid' : ORIGIN,
	secret: building ? 'secret.invalid' : BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: 'sqlite' }),
	emailAndPassword: { enabled: true },
	plugins: [
		anonymous({
			/*
			 * onLinkAccount handles the case where an anonymous user logs
			 * in to an existing account, and we sync it over.
			 */
			onLinkAccount: async ({ anonymousUser, newUser }) => {
				await assignSightings(anonymousUser.user.id, newUser.user.id);
				await assignReleased(anonymousUser.user.id, newUser.user.id);
			}
		}),
		passkey({
			registration: {
				requireSession: false,

				/*
				 * resolveUser handles the case where a brand new user is created by registering a passkey
				 */
				resolveUser: async ({ ctx, context }) => {
					// context is a string username
					const username = await validateUsername(
						context,
						ctx.context.internalAdapter.findUserByEmail
					);
					const isFirst = await adminNeeded();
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
				},

				/*
				 * afterVerification handles the case where an anonymous user is converted to a
				 * named user by registering a passkey
				 */
				afterVerification: async ({ ctx, context, user }) => {
					const session = await getSessionFromCtx(ctx);
					if (!session?.user.isAnonymous) {
						return;
					}
					const username = await validateUsername(
						context,
						ctx.context.internalAdapter.findUserByEmail
					);
					await ctx.context.internalAdapter.updateUser(user.id, {
						name: username,
						email: emailFromUsername(username),
						isAnonymous: false
					});
				}
			}
		}),
		sveltekitCookies(getRequestEvent) // make sure this is the last plugin in the array
	],
	hooks: {
		/*
		 * This hook validates the username before the passkey ceremony, so we never
		 * end up with failed validation causing orphaned clientsite passkeys
		 */
		before: createAuthMiddleware(async ({ path, query, context }) => {
			if (path !== '/passkey/generate-register-options') {
				return;
			}
			// Validate username in the before hook so we never end up with orphaned passkeys
			await validateUsername(query?.context, context.internalAdapter.findUserByEmail);
		})
	}
});

const validateUsername = async (
	arg: string | null | undefined,
	findUserByEmail: (email: string) => Promise<{ user: User; accounts: Account[] } | null>
): Promise<string> => {
	const username = normaliseUsername(arg);
	if (username.length === 0) {
		throw new APIError('BAD_REQUEST', { message: 'Invalid username' });
	}
	const existing = await findUserByEmail(emailFromUsername(username));
	if (existing) {
		throw new APIError('CONFLICT', { message: 'Username unavailable' });
	}
	return username;
};
