import type { Actions, PageServerLoad } from './$types';
import { getCats, getId, saveCat } from '#lib/server/db/cat.ts';
import * as m from '#lib/paraglide/messages.js';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { UPLOAD_BUCKET } from '$app/env/private';
import { Storage } from '@google-cloud/storage';
import { canUpload } from '#lib/server/db/role.ts';
import { error } from '@sveltejs/kit';
import { CURRENT_SERIES, IMAGE_FORMAT } from '$app/env/private';
import sharp from 'sharp';
import { thumbnail } from '#lib/utils.ts';

const SERIES = Number(CURRENT_SERIES);
const THUMB = [200, 114];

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
			const [cat, uploadedImage] = catFromForm(data);
			cat.uploader = user.id;
			const buffer = Buffer.from(await uploadedImage.arrayBuffer());
			const thumb = await makeThumbnail(buffer);
			const image = await makePosterImage(buffer);
			await saveFile(cat.image, image, IMAGE_FORMAT);
			await saveFile(thumbnail(cat.image), thumb, IMAGE_FORMAT);
			await saveCat(cat);
			return { success: true, id: cat.id, message: m.add_success({ number: cat.number }) };
		} catch (e) {
			console.error('Failed to upload cat', e);
			return { success: false, message: m.add_failure() };
		}
	}
} satisfies Actions;

const saveFile = async (filename: string, buffer: Buffer, contentType: string) => {
	if (UPLOAD_BUCKET) {
		const bucket = new Storage().bucket(UPLOAD_BUCKET);
		return bucket.file(filename).save(buffer, {
			resumable: false,
			contentType,
			metadata: { cacheControl: 'public, max-age=31536000, immutable' }
		});
	} else {
		const uploadPath = path.resolve('static', 'img', filename);
		await mkdir(path.dirname(uploadPath), { recursive: true });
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
	const ext = IMAGE_FORMAT.substring('image/'.length);
	const fileName = `${crypto.randomUUID()}.${ext}`;

	return [
		{
			id: getId({ series: Number(series!.valueOf()), number: Number(number!.valueOf()) }),
			series: Number(series!.valueOf()),
			number: Number(number!.valueOf()),
			name: name!.toString(),
			image: fileName,
			artistName: artist!.toString(),
			artistUrl: nullifyEmpty(artistUrl?.toString()),
			sightings: 0
		},
		imageFile
	];
};

const makeThumbnail = async (buffer: Buffer) =>
	await sharp(buffer)
		.resize({
			width: THUMB[0],
			height: THUMB[1],
			fit: 'cover'
		})
		.png()
		.toBuffer();

const makePosterImage = async (buffer: Buffer) => await sharp(buffer).png().toBuffer();
