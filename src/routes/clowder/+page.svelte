<script lang="ts">
	import { cats } from '#lib/clowder.ts';
	import * as m from '#lib/paraglide/messages.js';
	import * as Card from '#ui/card/index.ts';
</script>

<div class="px-3 py-6">
	{#if !$cats || $cats.length === 0}
		{m.noCats()}
	{:else}
		<div class="grid grid-cols-2 gap-2 md:grid-cols-4">
			{#each $cats as cat}
				<a href={`/c/${cat.id}`}>
					<Card.Root>
						<img src={cat.image} alt={cat.name} />
						<Card.Header>
							<Card.Title>{cat.name}</Card.Title>
							<Card.Description>{m.catNumber({ number: cat.number })}</Card.Description>
						</Card.Header>
					</Card.Root>
				</a>
			{/each}
		</div>
	{/if}
</div>
