import { createAuthClient } from 'better-auth/svelte';
import { passkeyClient } from '@better-auth/passkey/client';

export const authClient = createAuthClient({
	plugins: [passkeyClient()]
});

export const register = (username: string) =>
	authClient.passkey.addPasskey({
		context: username,
		createSession: true
	});

export const signin = () => authClient.signIn.passkey();

export const signout = () => authClient.signOut();
