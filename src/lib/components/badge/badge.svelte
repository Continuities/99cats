<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	let { colour } = $props();
</script>

<div class="relative aspect-square w-32">
	<svg
		class={`text-${colour} absolute z-0 w-full animate-spin animation-duration-[10s]`}
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 1000 1000"
	>
		<path
			d="M500 999.2A213 213 0 0 0 331.7 916c-28 0-55.3 5.5-81.3 16.3A211.7 211.7 0 0 0 67.7 749.6c37-88.8 9.5-191.2-66.9-249.6a211.7 211.7 0 0 0 67-249.6A211.7 211.7 0 0 0 250.3 67.7c26 10.8 53.3 16.3 81.3 16.3A213 213 0 0 0 500 .8 213 213 0 0 0 668.3 84c28 0 55.4-5.5 81.3-16.3a211.7 211.7 0 0 0 182.7 182.7A211.7 211.7 0 0 0 999.2 500a211.7 211.7 0 0 0-67 249.6 211.7 211.7 0 0 0-182.6 182.7 210.4 210.4 0 0 0-81.3-16.3A213 213 0 0 0 500 999.2Z"
			fill="currentColor"
		></path>
	</svg>
	<div
		class="align-center absolute inset-1/6 flex items-center justify-center text-center font-bold"
	>
		{m.found()}
	</div>
</div>
