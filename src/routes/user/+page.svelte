<script lang="ts">
	import { invalidate } from '$app/navigation';
	import * as m from '#lib/paraglide/messages.js';
	import Button from '#ui/button/button.svelte';
	import * as Field from '#ui/field/index.js';
	import CircleUserIcon from '@lucide/svelte/icons/circle-user';

	import { register, signin, signout } from '#lib/auth-client.ts';
	import Input from '#ui/input/input.svelte';
	import StatusMessage from '#lib/components/status-message/status-message.svelte';

	let { data } = $props();
	let { user } = $derived(data);
	let username = $state('');
	let errorMessage = $state<string | undefined>(undefined);
	let errorKey = $state<string | undefined>(undefined);
	let usernameIsValid = $derived(username.trim().length >= 5);
</script>

<div class="mx-auto flex max-w-lg flex-col gap-8 px-4">
	<h1 class="my-8 text-2xl">{m.user()}</h1>
	{#if !user || user.isAnonymous}
		<Field.Group>
			<Field.Set>
				<Field.Legend>{m.user_register()}</Field.Legend>
				<Field.Description>{m.user_register_description()}</Field.Description>
				<Field.Field>
					<Field.Label for="user_username">{m.user_username()}</Field.Label>
					<Input bind:value={username} placeholder={m.user_username_description()} />
				</Field.Field>
				<Button
					type="button"
					disabled={!usernameIsValid}
					onclick={async () => {
						const { error } = await register(username);
						if (error) {
							errorMessage = error.message;
							errorKey = String(Date.now());
						}
						invalidate('app:user');
					}}
				>
					{m.user_register()}
				</Button>
			</Field.Set>
		</Field.Group>
		<div class="text-center">— {m.user_or()} —</div>
		<Button
			type="button"
			onclick={async () => {
				const { error } = await signin();
				if (error) {
					errorMessage = error.message;
					errorKey = String(Date.now());
				}
				invalidate('app:user');
			}}
		>
			{m.user_signin()}
		</Button>
	{:else}
		<div class="flex gap-2 text-muted-foreground"><CircleUserIcon />{user.name}</div>
		<Button
			type="button"
			onclick={async () => {
				const { error } = await signout();
				if (error) {
					errorMessage = error.message;
					errorKey = String(Date.now());
				}
				invalidate('app:user');
			}}
		>
			{m.user_signout()}
		</Button>
	{/if}
</div>

{#if errorMessage}
	<StatusMessage error timeout={8000} key={errorKey}>
		{errorMessage}
	</StatusMessage>
{/if}
