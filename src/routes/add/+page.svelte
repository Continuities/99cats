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
	import { enhance } from '$app/forms';

	let { data, form }: PageProps = $props();
	let hideStatus = $state(true);
	let { freeNumbers, series } = $derived(data);
	let previewUrl = $state<string | null>(null);
	let busy = $state(false);

	const onFileChange = (e: Event) => {
		const file = (e.currentTarget as HTMLInputElement).files?.[0];
		if (previewUrl) {
			URL.revokeObjectURL(previewUrl);
		}
		previewUrl = file ? URL.createObjectURL(file) : null;
	};

	$effect(() => {
		if (!form) {
			return;
		}
		busy = false;
		previewUrl = null;
		hideStatus = false;
		const timer = setTimeout(() => {
			hideStatus = true;
		}, 8000);
		return () => clearTimeout(timer);
	});
</script>

<form
	class="mx-auto my-8 max-w-lg px-4"
	method="POST"
	enctype="multipart/form-data"
	use:enhance
	onsubmit={() => (busy = true)}
>
	<input type="hidden" name="series" value={series} />
	<Field.Group>
		<Field.Set>
			<Field.Legend>{m.add()}</Field.Legend>
			<Field.Description>{m.add_description()}</Field.Description>
		</Field.Set>
		<Field.Group>
			<Field.Field>
				<Field.Label for="add_image">{m.add_image()}</Field.Label>
				<div class="flex h-25 items-center justify-center">
					{#if previewUrl}
						<img class="h-full" src={previewUrl} alt={m.add_preview()} />
					{:else}
						<div class="rounded-md border-2 p-4 text-muted-foreground">
							<Cat size={64} />
						</div>
					{/if}
				</div>
				<Input
					id="add_image"
					name="image"
					type="file"
					accept="image/jpeg,image/png,image/webp,image/avif"
					required
					onchange={onFileChange}
				/>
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
			<Button type="submit" disabled={busy}>Submit</Button>
			<Button variant="outline" type="button" href="/">Cancel</Button>
		</Field.Field>
	</Field.Group>
</form>

{#if form && !hideStatus}
	<div
		class="pointer-events-none fixed inset-x-4 bottom-4 shadow-md"
		transition:fade={{ duration: 200 }}
	>
		<Alert.Root
			class={form.success ? 'border-accent bg-accent' : undefined}
			variant={!form.success ? 'destructive' : 'default'}
		>
			{#if form.success}
				<CircleCheckIcon />
			{:else}
				<CircleXIcon />
			{/if}
			<Alert.Title>{form.message}</Alert.Title>
			{#if form.success}
				<Alert.Description>
					<a class="pointer-events-auto" href={`/c/${form.id}/poster.png`} target="_blank">
						{m.add_poster()}
					</a>
				</Alert.Description>
			{/if}
		</Alert.Root>
	</div>
{/if}
