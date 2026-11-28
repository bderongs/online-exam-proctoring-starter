import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { buildPayload, signLocally, signSessionStart } from '../lib/signing.js';

function keyPair() {
  return crypto.generateKeyPairSync('ec', {
    namedCurve: 'prime256v1',
    publicKeyEncoding: { type: 'spki', format: 'der' },
    privateKeyEncoding: { type: 'sec1', format: 'der' },
  });
}

function verify(payload, signatureB64, publicKeyDer) {
  const key = crypto.createPublicKey({ key: publicKeyDer, format: 'der', type: 'spki' });
  return crypto.verify('sha256', Buffer.from(payload), key, Buffer.from(signatureB64, 'base64'));
}

test('payload has three fields without a profile, never a trailing comma', () => {
  assert.equal(buildPayload({ tenantName: 't', applicationReference: 'r', timestamp: 1 }), 't,r,1');
  assert.equal(buildPayload({ tenantName: 't', applicationReference: 'r', timestamp: 1, proctoringProfile: '' }), 't,r,1');
});

test('payload appends the profile as a fourth field', () => {
  assert.equal(
    buildPayload({ tenantName: 't', applicationReference: 'r', timestamp: 1, proctoringProfile: 'strict' }),
    't,r,1,strict',
  );
});

test('a local signature verifies against the public key', () => {
  const { publicKey, privateKey } = keyPair();
  const payload = 'trial-a1b2c3d4,starter-x,1704067200000';
  const signature = signLocally(payload, privateKey.toString('hex'));
  assert.ok(verify(payload, signature, publicKey));
  assert.ok(!verify(payload + 'x', signature, publicKey));
});

test('signSessionStart signs exactly the timestamp it returns, including the profile', async () => {
  const { publicKey, privateKey } = keyPair();
  const config = { tenant: 'trial-a1b2c3d4', signingKey: privateKey.toString('hex'), baseUrl: '', apiKey: '' };
  const { signature, timestamp } = await signSessionStart(/** @type {any} */ (config), {
    applicationReference: 'starter-x',
    proctoringProfile: 'starter-exam',
  });
  assert.ok(verify(`trial-a1b2c3d4,starter-x,${timestamp},starter-exam`, signature, publicKey));
});
