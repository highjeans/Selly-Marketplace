import env from './env';
import Dexie, { EntityTable } from 'dexie';
// helpful utility functions

// Converts a queryKey into a queryUrl
export const urlFromKey = (queryKey: string[]): string => {
    // this does add the VITE_API_URL for you, so don't do that!
    return (
        env.VITE_API_URL +
        queryKey
            .flatMap((v) => {
                return '/' + v;
            })
            .join('')
    );
};

export function capitalize(text: string): string {
    return text[0].toUpperCase() + text.substring(1).toLowerCase();
}

export function clamp(min: number, max: number, n: number): number {
    return Math.min(Math.max(n, min), max);
}

interface Key {
    id: string,
    privateKey: string | undefined;
}

const db = new Dexie('Keys') as Dexie & {
    keys: EntityTable<Key, 'id'>;
};

db.version(1).stores({
    keys: '++id, privateKey',
});

export type { Key };
export { db };

