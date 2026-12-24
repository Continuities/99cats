<script lang="ts">
	import type { Snippet } from 'svelte';
	import { slide } from 'svelte/transition';
	import * as Alert from '#ui/alert/index.ts';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import CircleXIcon from '@lucide/svelte/icons/circle-x';

	interface Props {
		error?: boolean;
		children: Snippet;
		description?: Snippet;
		timeout?: number;
		key?: string;
	}

	let { error, children, description, timeout, key }: Props = $props();
	let show = $state(false);

	$effect(() => {
		void key;
		show = true;
		if (!timeout) {
			return;
		}
		const timer = setTimeout(() => {
			show = false;
		}, timeout);
		return () => clearTimeout(timer);
	});
</script>

{#if show}
	<div
		class="pointer-events-none fixed inset-x-4 bottom-14 mx-auto max-w-lg"
		transition:slide={{ duration: 200 }}
	>
		<Alert.Root
			class={` shadow-md ${!error ? 'border-accent bg-accent' : ''}`}
			variant={error ? 'destructive' : 'default'}
		>
			{#if !error}
				<CircleCheckIcon />
			{:else}
				<CircleXIcon />
			{/if}
			<Alert.Title>{@render children()}</Alert.Title>
			{#if description}
				<Alert.Description>
					{@render description()}
				</Alert.Description>
			{/if}
		</Alert.Root>
	</div>
{/if}
