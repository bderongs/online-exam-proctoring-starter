// In-memory exam attempts. A real platform keeps these in its own database.
import crypto from 'node:crypto';

/** @typedef {{ type: string, id: string, receivedAt: string, trustScore?: number|null, outcome?: string }} ReceivedWebhook */
/** @typedef {{ reference: string, sessionId: string|null, createdAt: string, webhooks: ReceivedWebhook[] }} Attempt */

/** @type {Map<string, Attempt>} */
const attempts = new Map();
/** Webhook ids already handled: retries can deliver the same event twice. */
const seenEventIds = new Set();

export const REFERENCE_PATTERN = /^starter-[0-9a-f-]{36}$/;

export function createAttempt() {
  const reference = `starter-${crypto.randomUUID()}`;
  const attempt = { reference, sessionId: null, createdAt: new Date().toISOString(), webhooks: [] };
  attempts.set(reference, attempt);
  return attempt;
}

/** @param {string} reference */
export function getAttempt(reference) {
  return attempts.get(reference) ?? null;
}

/**
 * Records a webhook against its attempt. Returns false for a repeat delivery.
 * @param {any} event the verified webhook envelope
 */
export function recordWebhook(event) {
  if (seenEventIds.has(event.id)) return false;
  seenEventIds.add(event.id);

  const attempt = event.session ? attempts.get(event.session.applicationReference) : null;
  if (!attempt) return true; // A ping, or a session this server didn't start.

  /** @type {ReceivedWebhook} */
  const entry = { type: event.type, id: event.id, receivedAt: new Date().toISOString() };
  if (event.type === 'session.completed') entry.trustScore = event.data?.trustScore ?? null;
  if (event.type === 'review.completed') {
    entry.trustScore = event.data?.scoreAtClose ?? null;
    entry.outcome = event.data?.outcome;
  }
  attempt.webhooks.push(entry);
  return true;
}
