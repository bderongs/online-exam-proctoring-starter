// Verifying a ProctorSafe webhook. See "Verifying the signature":
// https://www.proctorsafe.eu/docs/integration#verifying-the-signature
import crypto from 'node:crypto';

const MAX_AGE_SECONDS = 300;

/**
 * True when `X-Proctor-Signature` is the HMAC-SHA256 of `timestamp + "." + rawBody` under your
 * signing secret, and the timestamp is less than five minutes old (so a captured request can't
 * be replayed). Always pass the raw request body, never a re-serialised object.
 *
 * @param {{ rawBody: string, signature?: string, timestamp?: string, secret: string, nowMs?: number }} input
 */
export function verifyWebhook({ rawBody, signature, timestamp, secret, nowMs = Date.now() }) {
  if (!signature || !timestamp || !secret) return false;
  const seconds = Number(timestamp);
  if (!Number.isFinite(seconds) || Math.abs(nowMs / 1000 - seconds) > MAX_AGE_SECONDS) return false;

  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
