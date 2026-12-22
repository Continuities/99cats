<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import Cat from '@lucide/svelte/icons/cat';
</script>

<div class="mx-auto flex max-w-lg flex-col gap-8 px-6 py-6">
	<div class="my-4 flex justify-center">
		<Cat class="text-muted-foreground" size="128" />
	</div>
	<h1 class="text-2xl">{m.what()}</h1>
	<p>{m.what_intro()}</p>
	<p>{m.what_description()}</p>
	<p>{m.what_instructions()}</p>
</div>
