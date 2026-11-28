import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyWebhook } from '../lib/webhook.js';

const secret = 'test-secret';
const rawBody = '{"id":"whevt_1","type":"webhook.ping"}';
const now = 1_800_000_000_000;
const timestamp = String(now / 1000);
const sign = (ts, body) => 'sha256=' + crypto.createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex');

test('accepts a correctly signed, fresh webhook', () => {
  assert.ok(verifyWebhook({ rawBody, signature: sign(timestamp, rawBody), timestamp, secret, nowMs: now }));
});

test('rejects a tampered body', () => {
  const signature = sign(timestamp, rawBody);
  assert.ok(!verifyWebhook({ rawBody: rawBody.replace('ping', 'pong'), signature, timestamp, secret, nowMs: now }));
});

test('rejects a webhook older than five minutes', () => {
  const old = String(now / 1000 - 301);
  assert.ok(!verifyWebhook({ rawBody, signature: sign(old, rawBody), timestamp: old, secret, nowMs: now }));
});

test('rejects missing headers or secret', () => {
  assert.ok(!verifyWebhook({ rawBody, signature: undefined, timestamp, secret, nowMs: now }));
  assert.ok(!verifyWebhook({ rawBody, signature: sign(timestamp, rawBody), timestamp: undefined, secret, nowMs: now }));
  assert.ok(!verifyWebhook({ rawBody, signature: sign(timestamp, rawBody), timestamp, secret: '', nowMs: now }));
});
