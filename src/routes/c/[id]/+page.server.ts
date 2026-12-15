import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.ts';
import { eq } from 'drizzle-orm';
import { cat as CAT_TABLE } from '#lib/server/db/schema.ts';

export const load: PageServerLoad = async ({ params }) => {
	const { id } = params;
	const result = await db.select().from(CAT_TABLE).where(eq(CAT_TABLE.id, id));
	if (result.length === 0) {
		error(404, 'Not found');
	}

	const cat: Cat = result[0];

	return { cat };
};
