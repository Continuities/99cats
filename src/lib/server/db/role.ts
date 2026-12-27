import { role as ROLE } from './schema';
import { db } from '.';
import { and, or, eq } from 'drizzle-orm';

export const canUpload = async (userId: string | undefined, series: number) => {
	if (!userId) {
		return false;
	}
	const result = await db
		.select()
		.from(ROLE)
		.where(
			and(
				eq(ROLE.user, userId),
				or(eq(ROLE.role, 'admin'), and(eq(ROLE.role, 'uploader'), eq(ROLE.series, series)))
			)
		);
	return result.length > 0;
};

export const canSeeAllCats = async (userId: string | undefined) => {
	if (!userId) {
		return false;
	}
	const result = await db
		.select()
		.from(ROLE)
		.where(and(eq(ROLE.user, userId), eq(ROLE.role, 'admin')));
	return result.length > 0;
};

export const adminNeeded = async () => (await db.$count(ROLE, eq(ROLE.role, 'admin'))) === 0;
