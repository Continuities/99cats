<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import { hasLocation } from '#lib/utils.ts';
	import * as Table from '#ui/table/index.js';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import PrinterIcon from '@lucide/svelte/icons/printer';
	import Badge from '#ui/badge/badge.svelte';
	let { data } = $props();
	let { cats } = $derived(data);
</script>

<div class="px-4">
	<h1 class="my-8 text-2xl">{m.cats()}</h1>
	<Table.Root>
		<Table.Header>
			<Table.Row>
				<Table.Head class="w-20">{m.cats_series()}</Table.Head>
				<Table.Head class="w-20">{m.cats_number()}</Table.Head>
				<Table.Head>{m.cats_name()}</Table.Head>
			</Table.Row>
		</Table.Header>
		<Table.Body>
			{#each cats as cat (cat.id)}
				<Table.Row class="relative">
					<Table.Cell>
						<a href="/c/{cat.id}" class="after:absolute after:inset-0 after:right-1/5">
							{cat.series}
						</a>
					</Table.Cell>
					<Table.Cell>{cat.number}</Table.Cell>
					<Table.Cell>{cat.name}</Table.Cell>
					<Table.Cell class="w-12 text-end">
						{#if hasLocation(cat)}
							<Badge class="font-bold">{cat.sightings}</Badge>
						{/if}
					</Table.Cell>
					<Table.Cell class="w-12 text-end">
						<a href={`/c/${cat.id}/poster.png`} target="_blank">
							<PrinterIcon />
						</a>
					</Table.Cell>
				</Table.Row>
			{/each}
		</Table.Body>
	</Table.Root>
</div>
