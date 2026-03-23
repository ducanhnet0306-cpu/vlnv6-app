import forge from 'node-forge';

let cachedPublicKey: any = null;

const getPublicKey = () => {
  if (cachedPublicKey) return cachedPublicKey;
  const key = process.env.EXPO_PUBLIC_RSA_KEY || process.env.NEXT_PUBLIC_RSA_KEY || '';
  if (!key) return null;
  try {
    const der = forge.util.decode64(key);
    const asn1 = forge.asn1.fromDer(der);
    cachedPublicKey = forge.pki.publicKeyFromAsn1(asn1);
    return cachedPublicKey;
  } catch (e) {
    return null;
  }
};

export const encryptPassword = async (message: string): Promise<string> => {
  const publicKey = getPublicKey();
  if (!publicKey) return message;
  
  const encrypted = publicKey.encrypt(message, 'RSA-OAEP', {
    md: forge.md.sha256.create(),
    mgf1: forge.mgf.mgf1.create(forge.md.sha256.create()),
  });
  return forge.util.encode64(encrypted);
};