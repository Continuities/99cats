import { getCat, hasLocation } from '#lib/server/db/cat.ts';
import { error, type RequestHandler } from '@sveltejs/kit';
import sharp from 'sharp';
import QRCode from 'qrcode';

const DPI = 300;
const PAGE_INCHES = [8.5, 11];
const QRCODE_INCHES = 2;
const TEXT_INCHES = [2, 2];

export const GET: RequestHandler = async ({ url, fetch, params }) => {
	try {
		const [cat, secret] = await getCat(params.id!);
		if (hasLocation(cat)) {
			error(404, 'Not found');
		}
		const imageResponse = await fetch(cat.image);
		const imageBuffer = await imageResponse.arrayBuffer();
		const posterUrl = `${url.protocol}//${url.host}/c/${cat.id}?s=${secret}`;
		console.log(posterUrl);
		const qrcode = await QRCode.toBuffer(posterUrl, {
			type: 'png',
			width: QRCODE_INCHES * DPI,
			errorCorrectionLevel: 'H'
		});
		const textBuffer = await sharp({
			create: {
				width: TEXT_INCHES[0] * DPI,
				height: TEXT_INCHES[1] * DPI,
				channels: 4,
				background: { r: 255, g: 255, b: 255, alpha: 1 }
			}
		})
			.composite([
				{
					input: {
						text: {
							text: `#${cat.number}`,
							font: 'Arial',
							// fontfile: '/absolute/path/to/font.ttf',
							width: TEXT_INCHES[0] * DPI - 50,
							height: (TEXT_INCHES[1] * DPI - 100) * 0.6,
							rgba: true
						}
					},
					top: 50,
					left: 50
				},
				{
					input: {
						text: {
							text: cat.artistName ?? '99cats',
							font: 'Arial',
							// fontfile: '/absolute/path/to/font.ttf',
							width: TEXT_INCHES[0] * DPI - 50,
							height: (TEXT_INCHES[1] * DPI - 100) * 0.4,
							rgba: true
						}
					},
					top: (TEXT_INCHES[1] * DPI - 100) * 0.6 + 100,
					left: 50
				}
			])

			.png()
			.toBuffer();
		const posterBuffer = await sharp(imageBuffer)
			.resize({
				width: PAGE_INCHES[0] * DPI,
				height: PAGE_INCHES[1] * DPI,
				position: 'top',
				fit: 'contain',
				background: { r: 255, g: 255, b: 255, alpha: 1 }
			})
			.composite([
				{
					input: qrcode,
					gravity: 'southeast',
					blend: 'over'
				},
				{
					input: textBuffer,
					top: PAGE_INCHES[1] * DPI - TEXT_INCHES[1] * DPI,
					left: PAGE_INCHES[0] * DPI - TEXT_INCHES[0] * DPI - QRCODE_INCHES * DPI,
					blend: 'over'
				}
			])
			.png({ compressionLevel: 9, palette: false })
			.toBuffer();
		return new Response(posterBuffer, {
			headers: {
				'Content-Type': 'image/png'
			}
		});
	} catch (e) {
		console.error(e);
		error(404, 'Not found');
	}
};
