import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../lib/config.js';

const base = { PROCTORSAFE_TENANT: 'trial-a1b2c3d4', PROCTORSAFE_API_KEY: 'x' };

test('accepts the minimal trial setup', () => {
  assert.equal(loadConfig(base).ok, true);
});

test('refuses a profile without an own signing key', () => {
  const result = loadConfig({ ...base, PROCTORSAFE_PROFILE: 'starter-exam' });
  assert.equal(result.ok, false);
});

test('refuses an unknown device policy', () => {
  assert.equal(loadConfig({ ...base, PROCTORSAFE_DEVICE_POLICY: 'phones_only' }).ok, false);
});

test('reports missing tenant and API key', () => {
  const result = loadConfig({});
  assert.equal(result.ok, false);
  assert.equal(/** @type {any} */ (result).errors.length, 2);
});
