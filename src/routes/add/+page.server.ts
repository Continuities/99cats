import type { Actions, PageServerLoad } from './$types';
import { getCats, getId, saveCat } from '#lib/server/db/cat.ts';
import * as m from '#lib/paraglide/messages.js';
import path from 'node:path';
import { writeFile } from 'node:fs/promises';
import { UPLOAD_BUCKET } from '$app/env/private';
import { Storage } from '@google-cloud/storage';
import { canUpload } from '#lib/server/db/role.ts';
import { error } from '@sveltejs/kit';
import { CURRENT_SERIES } from '$app/env/public';

const SERIES = Number(CURRENT_SERIES);

export const load: PageServerLoad = async ({ locals }) => {
	if (!(await canUpload(locals.user?.id, SERIES))) {
		error(401, 'Unauthorised');
	}
	const cats = await getCats(SERIES);
	const usedNumbers = new Set(cats.map((c) => c.number));
	const freeNumbers = Array(99)
		.fill(undefined)
		.map((_, i) => i + 1)
		.filter((n) => !usedNumbers.has(n));
	return {
		freeNumbers,
		series: SERIES
	};
};

export const actions = {
	default: async ({ locals, request }) => {
		const { user } = locals;
		if (!user || !(await canUpload(user.id, SERIES))) {
			error(401, 'Unauthorised');
		}
		try {
			const data = await request.formData();
			const [cat, image] = catFromForm(data);
			cat.uploader = user.id;
			// TODO: Create a 200x114 thumbnail
			// TODO: Re-encode the main image to remove metadata
			await saveFile(cat.image, image);
			await saveCat(cat);
			return { success: true, id: cat.id, message: m.add_success({ number: cat.number }) };
		} catch (e) {
			console.error('Failed to upload cat', e);
			return { success: false, message: m.add_failure() };
		}
	}
} satisfies Actions;

const saveFile = async (filename: string, file: File) => {
	if (UPLOAD_BUCKET) {
		const bucket = new Storage().bucket(UPLOAD_BUCKET);
		const buffer = Buffer.from(await file.arrayBuffer());
		return bucket.file(filename).save(buffer, {
			resumable: false,
			contentType: file.type,
			metadata: { cacheControl: 'public, max-age=31536000, immutable' }
		});
	} else {
		const uploadPath = path.resolve('static', 'img', filename);
		const buffer = Buffer.from(await file.arrayBuffer());
		return writeFile(uploadPath, buffer);
	}
};

const nullifyEmpty = (s: string | undefined) => ((s ?? '').length === 0 ? undefined : s);
const catFromForm = (form: FormData): [Cat, File] => {
	const series = form.get('series');
	const number = form.get('number');
	const name = form.get('name');
	const image = form.get('image');
	const artist = form.get('artist');
	const artistUrl = form.get('artist_url');

	for (const field of [series, number, name, image, artist]) {
		if (field === null) {
			throw new Error('Invalid form data');
		}
	}

	if (!(image instanceof File) || !image.type.startsWith('image/')) {
		throw new Error('Invalid image');
	}
	const imageFile: File = image;
	const ext = imageFile.type.substring('image/'.length);
	const fileName = `${crypto.randomUUID()}.${ext}`;

	return [
		{
			id: getId({ series: Number(series!.valueOf()), number: Number(number!.valueOf()) }),
			series: Number(series!.valueOf()),
			number: Number(number!.valueOf()),
			name: name!.toString(),
			image: fileName,
			artistName: artist!.toString(),
			artistUrl: nullifyEmpty(artistUrl?.toString())
		},
		imageFile
	];
};
