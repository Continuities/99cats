<script lang="ts">
	import type { PageProps } from './$types';
	import * as m from '#lib/paraglide/messages.js';
	import Cat from '@lucide/svelte/icons/cat';
	import * as Field from '#ui/field/index.js';
	import * as Select from '#ui/select/index.js';
	import { Button } from '#ui/button/index.js';
	import { Input } from '#ui/input/index.js';
	import * as Alert from '#ui/alert/index.js';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import CircleXIcon from '@lucide/svelte/icons/circle-x';
	import { fade } from 'svelte/transition';

	let { data, form }: PageProps = $props();
	let hideStatus = $state(true);
	let { freeNumbers, series } = $derived(data);

	$effect(() => {
		if (!form) {
			return;
		}
		hideStatus = false;
		const timer = setTimeout(() => {
			hideStatus = true;
		}, 5000);
		return () => clearTimeout(timer);
	});
</script>

<form class="mx-auto my-8 max-w-lg px-4" method="POST">
	<input type="hidden" name="series" value={series} />
	<Field.Group>
		<Field.Set>
			<Field.Legend>{m.add()}</Field.Legend>
			<Field.Description>{m.add_description()}</Field.Description>
		</Field.Set>
		<Field.Group>
			<Field.Field>
				<Field.Label for="add_image">{m.add_image()}</Field.Label>
				<Button id="add_image" type="button">{m.add_file()}</Button>
				<input type="hidden" name="image" value="TODO" />
			</Field.Field>
			<Field.Field>
				<Field.Label for="add_name">{m.add_name()}</Field.Label>
				<Input id="add_name" name="name" placeholder={m.add_name()} required />
			</Field.Field>
			<Field.Field>
				<Field.Label for="add_number">{m.add_number()}</Field.Label>
				<Select.Root type="single" name="number" value={String(freeNumbers[0])}>
					<Select.Trigger>
						<Select.Value />
					</Select.Trigger>
					<Select.Content>
						{#each freeNumbers as n}
							<Select.Item value={String(n)}>{n}</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
			</Field.Field>
		</Field.Group>
		<Field.Group>
			<Field.Field>
				<Field.Label for="add_artist">{m.add_artist()}</Field.Label>
				<Input id="add_artist" name="artist" required placeholder={m.add_artist()} />
			</Field.Field>
			<Field.Field>
				<Field.Label for="add_artist_url">{m.add_artist_url()}</Field.Label>
				<Input id="add_artist_url" name="artist_url" placeholder={m.add_artist_url()} />
			</Field.Field>
		</Field.Group>
		<Field.Field orientation="horizontal">
			<Button type="submit">Submit</Button>
			<Button variant="outline" type="button" href="/">Cancel</Button>
		</Field.Field>
	</Field.Group>
</form>

{#if form && !hideStatus}
	<div
		class="pointer-events-none fixed inset-x-4 bottom-24 shadow-md"
		transition:fade={{ duration: 200 }}
	>
		<Alert.Root
			class={form.success ? 'border-accent bg-accent/20' : undefined}
			variant={!form.success ? 'destructive' : 'default'}
		>
			{#if form.success}
				<CircleCheckIcon />
			{:else}
				<CircleXIcon />
			{/if}
			<Alert.Title>{form.message}</Alert.Title>
		</Alert.Root>
	</div>
{/if}
