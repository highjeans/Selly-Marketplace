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

export const KEY = window.atob(env.VITE_KEY); // SGV5IHRoZXJlLCBnZW5pdXMhIEkgaG9wZSB5b3UgZW5qb3llZCB5b3VyIGJyaWVmIG1vbWVudCBvZiBmZWVsaW5nIGxpa2UgYSBtYXN0ZXJtaW5kLiBKdXN0IHJlbWVtYmVyLCBldmVuIHRoZSBiZXN0IGhhY2tlcnMgY2Fu4oCZdCBjcmFjayB0aGUgY29kZSB0byBteSBzZWNyZXQgc3Rhc2guIEJldHRlciBsdWNrIG5leHQgdGltZSE=

export async function importKeyWithoutSalt(): Promise<{
    key: CryptoKey;
    salt: Uint8Array;
}> {
    const importedKey = await window.crypto.subtle.importKey(
        'raw',
        Uint8Array.from(KEY, (c) => c.charCodeAt(0)),
        { name: 'PBKDF2' },
        false,
        ['deriveKey']
    );
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    return {
        key: await importKeyWithSalt(importedKey, salt),
        salt,
    };
}

export async function importKeyWithSalt(
    key: CryptoKey,
    salt: Uint8Array
): Promise<CryptoKey> {
    return window.crypto.subtle.deriveKey(
        { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 },
        key,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );
}

export async function encryptPrivateKey(
    key: CryptoKey,
    iv: Uint8Array,
    salt: Uint8Array,
    message: string
): Promise<string> {
    const cipherText = new Uint8Array(
        await window.crypto.subtle.encrypt(
            { name: 'AES-GCM', iv },
            key,
            Uint8Array.from(message, (c) => c.charCodeAt(0))
        )
    );
    const data = new Uint8Array(iv.length + salt.length + cipherText.length);
    data.set(salt);
    data.set(iv, salt.length);
    data.set(cipherText, salt.length + iv.length);
    return window.btoa(String.fromCharCode(...data));
}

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
                { name: 'AES-GCM', iv },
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
            { name: 'AES-GCM', iv },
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
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt']
    );
}
