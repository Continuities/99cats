import Sqids from 'sqids';

const sqids = new Sqids({
	minLength: 6
});

export const getId = (cat: { series: number; number: number }): string =>
	sqids.encode([cat.series, cat.number]);
export const randomSecret = () => crypto.getRandomValues(new Uint8Array(3)).toHex();
