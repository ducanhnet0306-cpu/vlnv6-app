
import { Platform } from 'react-native';
import { phoneService } from "@/services/phone-service";
import * as forge from 'node-forge';
// Native alternative (commented). Keep for later if you switch to native build:
// import RNRSA from 'react-native-rsa-native';

export const rsa = {
    key: process.env.EXPO_PUBLIC_RSA_KEY as string | undefined,
    toBase64: function (buffer: ArrayBuffer | Uint8Array) {
        let binary = '';
        let bytes = new Uint8Array(buffer);
        for (let i = 0, l = bytes.byteLength; i < l; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    },
    ab2str: function (buffer: ArrayBuffer) {
        return String.fromCharCode(...Array.from(new Uint8Array(buffer)));
    },
    str2ab: function (str: string) {
        const buf = new ArrayBuffer(str.length);
        const bufView = new Uint8Array(buf);
        for (let i = 0, strLen = str.length; i < strLen; i++) {
            bufView[i] = str.charCodeAt(i);
        }
        return buf;
    },
    encrypt: async function (message: string): Promise<string> {
        if (!this.key) throw new Error('RSA public key is missing');
        // Nếu chạy trên web, fallback sang window.crypto.subtle như cũ
        if (Platform.OS === 'web' && typeof window !== 'undefined' && window.crypto?.subtle) {
            const k = this.str2ab(atob(this.key ?? ''));
            const pubKey = await window.crypto.subtle.importKey(
                'spki',
                k,
                { name: 'RSA-OAEP', hash: 'SHA-256' },
                false,
                ['encrypt']
            );
            const encoded = new TextEncoder().encode(message as string);
            const encrypted = await window.crypto.subtle.encrypt(
                { name: 'RSA-OAEP' },
                pubKey,
                encoded
            );
            return this.toBase64(new Uint8Array(encrypted));
        }
        // Sử dụng node-forge (pure JS) để điều này hoạt động trong Expo Go và các runtime JS của React Native.
        try {
            let pubKeyPem = this.key;
            if (!pubKeyPem.includes('-----BEGIN')) {
                const keyBase64 = (pubKeyPem || '').replace(/\s+/g, '');
                const chunked = keyBase64.match(/.{1,64}/g)?.join('\n') || keyBase64;
                pubKeyPem = `-----BEGIN PUBLIC KEY-----\n${chunked}\n-----END PUBLIC KEY-----`;
            }

            const pub = forge.pki.publicKeyFromPem(pubKeyPem);
            const encrypted = pub.encrypt(message, 'RSA-OAEP', {
                md: forge.md.sha256.create(),
                mgf1: forge.mgf1.create ? forge.mgf1.create(forge.md.sha256.create()) : undefined,
            });
            return forge.util.encode64(encrypted);
        } catch (err) {
            throw err;
        }
    }
};

export const getEncryptedPhone = async (classifiedId: string | number, phoneEnc: string, userId = 0): Promise<string> => {
    try {
        const data = await rsa.encrypt(`${userId}|${phoneEnc}`);
        const resp = await phoneService.showPhone({ data, id: String(classifiedId) });
        if (resp && typeof resp.phone === 'string') {
            return resp.phone;
        }
        return '';
    } catch {
        return '';
    }
};