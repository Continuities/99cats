import { createAuthClient } from 'better-auth/svelte';
import { passkeyClient } from '@better-auth/passkey/client';
import { anonymousClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
	plugins: [anonymousClient(), passkeyClient()]
});

export const register = (username: string) =>
	authClient.passkey.addPasskey({
		context: username,
		name: username,
		createSession: true
	});

export const signin = () => authClient.signIn.passkey();

export const signout = () => authClient.signOut();
