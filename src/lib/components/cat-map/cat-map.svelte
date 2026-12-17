<script lang="ts">
	import { Map, TileLayer, Marker } from 'sveaflet';

	interface Props {
		cats: CatLocation[];
		center: CatLocation;
	}

	let { cats, center }: Props = $props();
</script>

<div class="z-0 aspect-video w-full">
	<Map
		options={{
			center: [center.latitude, center.longitude],
			zoom: 17,
			dragging: false
		}}
	>
		<TileLayer url={'https://tile.openstreetmap.org/{z}/{x}/{y}.png'} />
		{#each cats as cat}
			<Marker latLng={[cat.latitude, cat.longitude]} />
		{/each}
	</Map>
</div>
