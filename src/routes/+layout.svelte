<script lang="ts">
	import type { Path } from '$app/types';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { locales, localizeHref } from '#lib/paraglide/runtime.js';
	import { ParaglideMessage } from '@inlang/paraglide-js-svelte';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import { ModeWatcher } from 'mode-watcher';
	import * as m from '#lib/paraglide/messages.js';
	import Cat from '@lucide/svelte/icons/cat';
	import CircleQuestionMark from '@lucide/svelte/icons/circle-question-mark';
	import CircleUserIcon from '@lucide/svelte/icons/circle-user';
	import CirclePlusIcon from '@lucide/svelte/icons/circle-plus';

	let { children, data }: LayoutProps = $props();
	let { canUpload, canSeeAllCats } = $derived(data);
</script>

<svelte:head>
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<link rel="icon" href={favicon} />
	<title>{m.title()}</title>
</svelte:head>

<ModeWatcher />

<div class="absolute top-0 right-0 bottom-0 left-0 flex flex-col">
	<nav
		class="flex shrink-0 items-center justify-between bg-secondary p-3 text-3xl text-secondary-foreground"
	>
		<a href="/" class="flex items-center gap-2">
			<Cat class="text-muted-foreground" size="32" />
			{m.title()}
		</a>
		<div class="flex gap-2">
			{#if canSeeAllCats}
				<a href="/cats" title={m.cats()}>
					<Cat />
				</a>
			{/if}
			{#if canUpload}
				<a href="/add" title={m.add()}>
					<CirclePlusIcon />
				</a>
			{/if}
			<a href="/user" title={m.user()}>
				<CircleUserIcon />
			</a>
			<a href="/about" title={m.what()}>
				<CircleQuestionMark />
			</a>
		</div>
	</nav>

	<main class="grow">
		{@render children()}
	</main>

	<footer
		class="flex shrink-0 items-center justify-between bg-secondary p-3 text-xs text-secondary-foreground"
	>
		<div class="flex w-full flex-col gap-1">
			<a href="/about" class="underline">{m.what()}</a>
			<span>
				<ParaglideMessage message={m.license}>
					{#snippet link({ children, options })}
						<a href={localizeHref(options.to)} target="_blank" class="underline">
							{@render children?.()}
						</a>
					{/snippet}
				</ParaglideMessage>
			</span>
			<div>{m.artLicense()}</div>
		</div>
		<a href="https://github.com/Continuities/99cats" target="_blank" aria-label="github">
			<svg
				xmlns="http://w3.org"
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="currentColor"
				aria-hidden="true"
			>
				<path
					fill-rule="evenodd"
					clip-rule="evenodd"
					d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
				/>
			</svg>
		</a>
	</footer>
</div>

<div style="display:none">
	{#each locales as locale (locale)}
		<a href={resolve(localizeHref(page.url.pathname, { locale }) as Path)}>{locale}</a>
	{/each}
</div>
