# Verify a proctoring webhook signature

ProctorSafe tells your platform how each session went with webhooks: `session.started`, `session.completed` (with the trust score), `review.completed` and others. Set a signing secret on the endpoint and every request carries an HMAC-SHA256 signature, so you know the body wasn't altered.

## How the starter does it

`POST /webhooks/proctorsafe` in `server.js`, with the check in `lib/webhook.js`:

- It keeps the **raw request body**, because the signature covers the exact bytes sent. Re-serialised JSON can differ.
- It computes `sha256=` + HMAC-SHA256 of `X-Proctor-Timestamp + "." + rawBody` with `PROCTORSAFE_WEBHOOK_SECRET`, and compares in constant time.
- It rejects requests older than five minutes, so a captured request can't be replayed.
- It answers `200` first and processes afterwards. ProctorSafe waits up to 10 seconds and retries on failure.
- It ignores an event id it has already handled, since retries can deliver the same event twice.

Endpoints must be public `https` URLs. Locally, use a tunnel (see the README).

## Full reference

- [Verifying the signature](https://www.proctorsafe.eu/docs/integration#verifying-the-signature)
- [Delivery, retries and idempotency](https://www.proctorsafe.eu/docs/integration#delivery-retries-and-idempotency)
- [Event types](https://www.proctorsafe.eu/docs/integration#event-types)
