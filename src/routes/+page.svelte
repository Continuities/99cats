<script lang="ts">
	import CatCard from '#lib/components/cat-card/cat-card.svelte';

	let { data } = $props();
	let { cats } = $derived(data);
	let catSet = $derived(new Set((cats ?? []).map((c) => c.number)));
</script>

<div class="px-3 py-6">
	<div class="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-10">
		{#each cats as cat (cat.id)}
			<a href={`/c/${cat.id}`}>
				<CatCard {...cat} />
			</a>
		{/each}
		{#each { length: 99 }, i}
			{#if !catSet.has(i + 1)}
				<CatCard number={i + 1} />
			{/if}
		{/each}
	</div>
</div>
