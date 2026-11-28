// Signing a session start. See "Signature" in the ProctorSafe integration guide:
// https://www.proctorsafe.eu/docs/integration#signature
import crypto from 'node:crypto';

/**
 * The exact string ProctorSafe verifies: `tenant,reference,timestamp`, plus `,profile` only
 * when a proctoring profile is named. Never a trailing comma or an empty fourth field.
 *
 * @param {{ tenantName: string, applicationReference: string, timestamp: number, proctoringProfile?: string }} input
 */
export function buildPayload({ tenantName, applicationReference, timestamp, proctoringProfile }) {
  const fields = [tenantName, applicationReference, String(timestamp)];
  if (proctoringProfile) fields.push(proctoringProfile);
  return fields.join(',');
}

/**
 * Signs with your own ECDSA P-256 private key (SEC1 DER, hex). Returns a base64 DER signature.
 *
 * @param {string} payload
 * @param {string} privateKeyHex
 */
export function signLocally(payload, privateKeyHex) {
  const key = crypto.createPrivateKey({
    key: Buffer.from(privateKeyHex.trim(), 'hex'),
    format: 'der',
    type: 'sec1',
  });
  return crypto.sign('sha256', Buffer.from(payload), key).toString('base64');
}

/**
 * Asks ProctorSafe's create helper to sign with the key it generated for your tenant.
 * It cannot sign a proctoring profile name.
 *
 * @param {{ baseUrl: string, apiKey: string, tenantName: string, applicationReference: string }} input
 * @returns {Promise<{ signature: string, timestamp: number }>}
 */
export async function signWithHelper({ baseUrl, apiKey, tenantName, applicationReference }) {
  const response = await fetch(`${baseUrl}/api/proctor/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ tenant_name: tenantName, application_reference: applicationReference }),
  });
  if (!response.ok) throw new Error(`create helper answered ${response.status}`);
  const { signature, timestamp } = await response.json();
  return { signature, timestamp };
}

/**
 * Mints the timestamp and signs it in one step, so what the SDK forwards to ProctorSafe is
 * byte-for-byte what was signed.
 *
 * @param {import('./config.js').StarterConfig} config
 * @param {{ applicationReference: string, proctoringProfile?: string }} request
 * @returns {Promise<{ signature: string, timestamp: number }>}
 */
export async function signSessionStart(config, { applicationReference, proctoringProfile }) {
  if (config.signingKey) {
    const timestamp = Date.now();
    const payload = buildPayload({ tenantName: config.tenant, applicationReference, timestamp, proctoringProfile });
    return { signature: signLocally(payload, config.signingKey), timestamp };
  }
  return signWithHelper({
    baseUrl: config.baseUrl,
    apiKey: config.apiKey,
    tenantName: config.tenant,
    applicationReference,
  });
}
