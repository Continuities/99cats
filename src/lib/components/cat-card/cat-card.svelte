<script lang="ts">
	import * as Card from '#ui/card/index.ts';
	import * as m from '#lib/paraglide/messages.js';
	import CatIcon from '@lucide/svelte/icons/cat';
	import { IMAGE_PATH } from '$app/env/public';
	import { thumbnail } from '#lib/utils.ts';

	let { image, name, number }: Partial<Cat> = $props();
</script>

<Card.Root class={`pt-0 ${image ? '' : 'opacity-50'}`}>
	{#if image}
		<img
			src={`${IMAGE_PATH}${thumbnail(image)}`}
			alt={name}
			class="aspect-video object-cover object-center"
		/>
	{:else}
		<div class="flex aspect-video items-center justify-center bg-background text-muted">
			<CatIcon size="64" />
		</div>
	{/if}
	<Card.Header class="gap-0">
		<Card.Description>{number ? m.catNumber({ number }) : '???'}</Card.Description>
		<Card.Title>{name ?? '???'}</Card.Title>
	</Card.Header>
</Card.Root>
