<script lang="ts">
	import type { PageProps } from './$types';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import * as m from '#lib/paraglide/messages.js';
	import { addCat } from '#lib/clowder.ts';
	import { Button } from '#ui/button/index.ts';
	import CatIcon from '@lucide/svelte/icons/cat';
	import PaletteIcon from '@lucide/svelte/icons/palette';
	import Badge from '#lib/components/badge/badge.svelte';
	import ReleaseDialog from '#lib/components/release-dialog/release-dialog.svelte';
	import { browser } from '$app/env';
	import { IMAGE_PATH } from '$app/env/public';

	let { data }: PageProps = $props();
	let { cat, wasFound, canRelease, sightings } = $derived(data);
	let isReleased = $derived(typeof cat.latitude === 'number' && typeof cat.longitude === 'number');

	$effect(() => {
		if (wasFound) {
			addCat(cat);
			goto(page.url.pathname, { state: {}, shallow: true, replace: true });
		}
	});
</script>

{#if wasFound && isReleased}
	<div class="pointer-events-none fixed top-2 right-2">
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
		{#if cat.artistName}
			<a href={cat.artistUrl} target="_blank" class="flex items-center gap-1 text-lg">
				<PaletteIcon size="18" />{cat.artistName}
			</a>
		{/if}
		<div class="text-muted-foreground">
			{m.foundBy({ sightings })}
		</div>
	</div>
	<img src={`${IMAGE_PATH}${cat.image}`} alt={cat.name} />
	{#if isReleased}
		<div class="p-4 text-lg">
			{m.foundAt()}
		</div>
		{#if browser}
			{#await import('#lib/components/cat-map/cat-map.svelte') then { default: CatMap }}
				<CatMap
					cats={[{ latitude: cat.latitude!, longitude: cat.longitude! }]}
					center={{ latitude: cat.latitude!, longitude: cat.longitude! }}
				/>
			{/await}
		{/if}
	{:else if canRelease}
		<ReleaseDialog {cat} />
	{/if}
</div>

<div class="fixed right-0 bottom-24 left-0 flex justify-center">
	<Button href="/" aria-label="m.clowder()">
		<CatIcon data-icon="inline-start" />{m.clowder()}
	</Button>
</div>
