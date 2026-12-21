import { drizzle } from 'drizzle-orm/libsql';
import { cat } from './schema';
import { getId } from './cat';

async function main() {
	console.log('Seeding database...');
	const db = drizzle(process.env.DATABASE_URL!);

	await db.insert(cat).values([
		{
			id: getId({ series: 1, number: 1 }),
			name: 'Test Cat',
			image: '/img/cat.avif',
			number: 1,
			series: 1
		},
		{
			id: getId({ series: 1, number: 2 }),
			name: 'Test Cat 2',
			image: '/img/cat2.jpg',
			number: 2,
			series: 1
		},
		{
			id: getId({ series: 1, number: 3 }),
			name: 'Test Cat 3',
			image: '/img/cat3.webp',
			number: 3,
			series: 1
		},
		{
			id: getId({ series: 1, number: 4 }),
			name: 'Test Cat 4',
			image: '/img/cat4.jpg',
			number: 4,
			series: 1
		},
		{
			id: getId({ series: 1, number: 5 }),
			name: 'Test Cat 5',
			image: '/img/cat5.webp',
			number: 5,
			series: 1
		},
		{
			id: getId({ series: 1, number: 6 }),
			name: "Daddy's Boy",
			image: '/img/cat-6.jpg',
			number: 6,
			series: 1
		},
		{
			id: getId({ series: 1, number: 99 }),
			name: 'Last Cat',
			image: '/img/nyan.jpg',
			number: 99,
			series: 1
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
