import { Dexie, liveQuery, type EntityTable } from 'dexie';

const db = new Dexie('clowder') as Dexie & {
	cats: EntityTable<Cat, 'id'>;
};
db.version(1).stores({
	cats: 'id, series, number'
});

export const addCat = (cat: Cat) => db.cats.add(cat);
export const getCat = (id: string) => db.cats.get(id);
export let cats = liveQuery(() => db.cats.toArray());
