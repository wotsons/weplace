// Gera um par de chaves Ed25519 para assinar os access tokens e o segredo do HMAC dos códigos.
// Imprime as linhas prontas para colar no .env (PEM em base64, uma linha cada).
import { generateKeyPairSync, randomBytes } from 'node:crypto';

const { privateKey, publicKey } = generateKeyPairSync('ed25519', {
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

const b64 = (pem) => Buffer.from(pem).toString('base64');

console.log(`JWT_PRIVATE_KEY=${b64(privateKey)}`);
console.log(`JWT_PUBLIC_KEY=${b64(publicKey)}`);
console.log(`CODE_HMAC_SECRET=${randomBytes(32).toString('base64url')}`);
