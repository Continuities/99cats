<script lang="ts">
	import * as Dialog from '#ui/dialog/index.ts';
	import { Button } from '#ui/button/index.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { onMount } from 'svelte';
	import Spinner from '../ui/spinner/spinner.svelte';
	import { browser } from '$app/env';
	import MapPlaceholder from '../map-placeholder/map-placeholder.svelte';

	interface Props {
		cat: Cat;
	}

	let { cat }: Props = $props();
	let location = $state<CatLocation | undefined>();
	let loadState = $state<'loading' | 'failed' | 'pending'>('pending');
	let canRelease = $derived(location !== undefined && loadState === 'pending');

	function getLocation() {
		try {
			loadState = 'loading';
			navigator.geolocation.getCurrentPosition(
				(p) => {
					location = p.coords;
					loadState = 'pending';
				},
				(e) => {
					loadState = 'failed';
					console.error('Failed to get location', e);
				},
				{
					enableHighAccuracy: true,
					timeout: 10000,
					maximumAge: 0
				}
			);
		} catch (e) {
			loadState = 'failed';
			console.error('Failed to get location', e);
		}
	}

	onMount(() => {
		getLocation();
	});
</script>

<Dialog.Root open>
	<Dialog.Content
		interactOutsideBehavior="ignore"
		escapeKeydownBehavior="ignore"
		showCloseButton={false}
	>
		<Dialog.Header>
			<Dialog.Title>{m.releaseTitle({ number: cat.number })}</Dialog.Title>
			<Dialog.Description>{m.releaseDescription()}</Dialog.Description>
		</Dialog.Header>
		{#if loadState === 'loading'}
			<MapPlaceholder />
		{:else if location && loadState === 'pending'}
			{m.verifyLocation()}
			{#if browser}
				{#await import('#lib/components/cat-map/cat-map.svelte')}
					<MapPlaceholder />
				{:then { default: CatMap }}
					<CatMap cats={[location]} center={location} />
				{/await}
			{/if}
		{:else}
			{m.noLocation()}
		{/if}
		<Dialog.Footer>
			<form class="w-full" method="POST" action="?/release">
				{#if location}
					<input type="hidden" name="latitude" value={location.latitude} />
					<input type="hidden" name="longitude" value={location.longitude} />
				{/if}
				<Button class="w-full" type="submit" disabled={!canRelease}>{m.releaseButton()}</Button>
			</form>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
