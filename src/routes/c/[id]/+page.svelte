<script lang="ts">
	import type { PageProps } from './$types';
	import * as m from '#lib/paraglide/messages.js';
	import * as Card from '#ui/card/index.ts';
	import { addCat } from '#lib/clowder.ts';
	let { data }: PageProps = $props();
	let { cat } = $derived(data);

	$effect(() => {
		addCat(cat);
	});
</script>

<Card.Root class="m-2">
	<Card.Header>
		<Card.Title>{cat.name}</Card.Title>
		<Card.Description>{m.found({ number: cat.number })}</Card.Description>
	</Card.Header>
	<Card.Content>
		<img src={cat.image} alt={cat.name} />
	</Card.Content>
</Card.Root>
