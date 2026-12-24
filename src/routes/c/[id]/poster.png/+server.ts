import { getCat } from '#lib/server/db/cat.ts';
import { error, type RequestHandler } from '@sveltejs/kit';
import sharp from 'sharp';
import QRCode from 'qrcode';
import * as m from '#lib/paraglide/messages.js';
import { IMAGE_PATH } from '$app/env/public';
import { canSeeAllCats } from '#lib/server/db/role.ts';
import { hasLocation } from '#lib/utils.ts';

const DPI = 300;
const PAGE_INCHES = [8.5, 11];
const QRCODE_INCHES = 2;
const INFO_INCHES = [2, 2];
const MARGIN_INCHES = [0.2, 0.2];
const NUMBER_PERCENT = 0.7;

const pageHeight = PAGE_INCHES[1] * DPI;
const pageWidth = PAGE_INCHES[0] * DPI;
const marginX = MARGIN_INCHES[0] * DPI;
const marginY = MARGIN_INCHES[1] * DPI;
const imageWidth = pageWidth - marginX * 2;
const codeSize = QRCODE_INCHES * DPI;
const imageHeight = pageHeight - codeSize - marginY;
const infoWidth = INFO_INCHES[0] * DPI - marginX;
const infoHeight = INFO_INCHES[1] * DPI - marginY * 2;
const numberHeight = infoHeight * NUMBER_PERCENT;
const artistHeight = infoHeight - numberHeight - marginY;

export const GET: RequestHandler = async ({ locals, url, fetch, params }) => {
	try {
		const [cat, secret] = await getCat(params.id!);
		if (hasLocation(cat)) {
			if (!(await canSeeAllCats(locals.user?.id))) {
				error(404, 'Not found');
			}
		}
		const imageResponse = await fetch(`${IMAGE_PATH}${cat.image}`);
		const posterUrl = `${url.protocol}//${url.host}/c/${cat.id}?s=${secret}`;
		const imageBuffer = await sharp(await imageResponse.arrayBuffer())
			.resize({
				width: imageWidth,
				height: imageHeight,
				position: 'top',
				fit: 'contain',
				background: { r: 255, g: 255, b: 255, alpha: 1 }
			})
			.png()
			.toBuffer();
		const qrcode = await QRCode.toBuffer(posterUrl, {
			type: 'png',
			width: codeSize,
			errorCorrectionLevel: 'H'
		});
		const infoBuffer = await sharp({
			create: {
				width: infoWidth,
				height: infoHeight,
				channels: 4,
				background: { r: 255, g: 255, b: 255, alpha: 1 }
			}
		})
			.composite([
				{
					input: {
						text: {
							text: `${cat.number}`,
							align: 'right',
							font: 'Arial',
							// fontfile: '/absolute/path/to/font.ttf',
							width: infoWidth,
							height: numberHeight,
							rgba: true
						}
					},
					gravity: 'northeast'
					// top: marginY,
					// left: marginX
				},
				{
					input: {
						text: {
							text: m.by({ artist: cat.artistName ?? 'unknown' }),
							font: 'Arial',
							// fontfile: '/absolute/path/to/font.ttf',
							width: infoWidth,
							height: artistHeight,
							rgba: true
						}
					},
					gravity: 'southeast'
				}
			])

			.png()
			.toBuffer();
		const posterBuffer = await sharp({
			create: {
				width: pageWidth,
				height: pageHeight,
				channels: 4,
				background: { r: 255, g: 255, b: 255, alpha: 1 }
			}
		})
			.composite([
				{
					input: imageBuffer,
					top: marginY,
					left: marginX,
					blend: 'over'
				},
				{
					input: qrcode,
					gravity: 'southeast',
					blend: 'over'
				},
				{
					input: infoBuffer,
					top: pageHeight - infoHeight - marginY,
					left: pageWidth - codeSize - infoWidth,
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
