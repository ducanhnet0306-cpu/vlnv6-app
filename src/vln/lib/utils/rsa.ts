import forge from 'node-forge';

const getRsaKey = () => process.env.EXPO_PUBLIC_RSA_KEY || process.env.NEXT_PUBLIC_RSA_KEY || '';

export const encryptPassword = async (message: string): Promise<string> => {
  const key = getRsaKey();
  if (!key) return message;
  const der = forge.util.decode64(key);
  const asn1 = forge.asn1.fromDer(der);
  const publicKey = forge.pki.publicKeyFromAsn1(asn1);
  const encrypted = publicKey.encrypt(message, 'RSA-OAEP', {
    md: forge.md.sha256.create(),
    mgf1: forge.mgf.mgf1.create(forge.md.sha256.create()),
  });
  return forge.util.encode64(encrypted);
};