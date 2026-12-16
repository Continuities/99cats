<script lang="ts">
	import type { PageProps } from './$types';
	import * as m from '#lib/paraglide/messages.js';
	import { addCat } from '#lib/clowder.ts';
	import { Button } from '#ui/button/index.ts';
	import CatIcon from '@lucide/svelte/icons/cat';
	import Badge from '#lib/components/badge/badge.svelte';

	let { data }: PageProps = $props();
	let { cat, isNewFind } = $derived(data);

	$effect(() => {
		if (isNewFind) {
			addCat(cat);
		}
	});
</script>

{#if isNewFind}
	<div class="fixed top-2 right-2">
		<Badge colour="primary" />
	</div>
{/if}

<div class="mx-auto flex max-w-lg flex-col">
	<div class="flex flex-col px-3 py-6">
		<div class="text-sm text-muted-foreground">
			{m.catNumber({ number: cat.number })}
		</div>
		<div class="text-2xl">
			{cat.name}
		</div>
	</div>
	<img src={cat.image} alt={cat.name} />
</div>

<div class="fixed right-0 bottom-20 left-0 flex justify-center">
	<Button href="/" aria-label="m.clowder()">
		<CatIcon data-icon="inline-start" />{m.clowder()}
	</Button>
</div>
