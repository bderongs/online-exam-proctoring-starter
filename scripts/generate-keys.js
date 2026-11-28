// Generates an ECDSA P-256 key pair for signing session starts yourself.
// Paste the public key in the dashboard (Settings → Custom Public Key) and the private key
// in .env as PROCTORSAFE_SIGNING_KEY. The private key is printed once and stored nowhere.
import crypto from 'node:crypto';

const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', {
  namedCurve: 'prime256v1',
  publicKeyEncoding: { type: 'spki', format: 'der' },
  privateKeyEncoding: { type: 'sec1', format: 'der' },
});

console.log('Public key (paste in the dashboard under Settings → Custom Public Key):');
console.log(publicKey.toString('hex'));
console.log('\nPrivate key (put in .env as PROCTORSAFE_SIGNING_KEY, never share or commit it):');
console.log(privateKey.toString('hex'));
