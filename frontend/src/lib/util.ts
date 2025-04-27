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
    id: string;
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

export async function decrypt(
    privateKey: CryptoKey,
    publicKey: string,
    message: string
): Promise<string> {
    const pubKey = await window.crypto.subtle.importKey(
        'spki',
        Uint8Array.from(window.atob(publicKey), (c) => c.charCodeAt(0)),
        { name: 'ECDH', namedCurve: 'P-256' },
        true,
        []
    );
    const sharedSecret = await generateSharedSecret(privateKey, pubKey);
    const data = Uint8Array.from(window.atob(message), (c) => c.charCodeAt(0));
    const iv = data.subarray(0, 16);
    const cipherText = data.subarray(16);
    return String.fromCharCode(
        ...new Uint8Array(
            await window.crypto.subtle.decrypt(
                { name: 'AES-CBC', iv },
                sharedSecret,
                cipherText
            )
        )
    );
}

export async function encrypt(
    privateKey: CryptoKey,
    publicKey: string,
    message: string
): Promise<string> {
    const pubKey = await window.crypto.subtle.importKey(
        'spki',
        Uint8Array.from(window.atob(publicKey), (c) => c.charCodeAt(0)),
        { name: 'ECDH', namedCurve: 'P-256' },
        false,
        []
    );
    const sharedSecret = await generateSharedSecret(privateKey, pubKey);
    const iv = window.crypto.getRandomValues(new Uint8Array(16));
    const cipherText = new Uint8Array(
        await window.crypto.subtle.encrypt(
            { name: 'AES-CBC', iv },
            sharedSecret,
            Uint8Array.from(message, (c) => c.charCodeAt(0))
        )
    );
    const data = new Uint8Array(iv.length + cipherText.length);
    data.set(iv);
    data.set(cipherText, iv.length);
    return window.btoa(String.fromCharCode(...data));
}

async function generateSharedSecret(
    privateKey: CryptoKey,
    publicKey: CryptoKey
): Promise<CryptoKey> {
    return window.crypto.subtle.deriveKey(
        { name: 'ECDH', public: publicKey },
        privateKey,
        { name: 'AES-CBC', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );
}
