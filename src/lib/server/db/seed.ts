import { drizzle } from 'drizzle-orm/libsql';
import { cat } from './schema';

async function main() {
	console.log('Seeding database...');
	const db = drizzle(process.env.DATABASE_URL!);

	await db.insert(cat).values([
		{
			name: 'Test Cat',
			image: '/img/cat.avif',
			number: 1,
			series: 'test-series',
			latitude: 45.53055522729521,
			longitude: -73.60937843607176
		},
		{
			name: 'Test Cat 2',
			image: '/img/cat2.jpg',
			number: 2,
			series: 'test-series',
			latitude: 45.53055522729521,
			longitude: -73.60937843607176
		},
		{
			name: 'Test Cat 3',
			image: '/img/cat3.webp',
			number: 3,
			series: 'test-series',
			latitude: 45.53055522729521,
			longitude: -73.60937843607176
		},
		{
			name: 'Test Cat 4',
			image: '/img/cat4.jpg',
			number: 4,
			series: 'test-series',
			latitude: 45.53055522729521,
			longitude: -73.60937843607176
		},
		{
			name: 'Test Cat 5',
			image: '/img/cat5.webp',
			number: 5,
			series: 'test-series',
			latitude: 45.53055522729521,
			longitude: -73.60937843607176
		},
		{
			name: "Daddy's Boy",
			image: '/img/cat-6.jpg',
			number: 6,
			series: 'test-series',
			latitude: 45.53055522729521,
			longitude: -73.60937843607176
		}
	]);

	console.log('Seeding complete.');
}

main()
	.catch((err) => {
		console.error('Seed failed:', err);
		process.exit(1);
	})
	.finally(() => {
		process.exit(0);
	});
