# Sign a proctoring session start on your server

Every ProctorSafe session start is signed by default, so nobody else can open sessions on your account. The signature is made on your server, never in the browser.

## How the starter does it

The exam page passes a `sign` callback to `Proctor.start()`. The SDK calls it just before the session opens, after the candidate's onboarding check, so the signature is fresh even when onboarding takes a while. The callback asks the starter's server (`POST /api/proctor-sign`), which:

1. Checks the tenant and that the attempt reference is one it issued.
2. Mints a timestamp and signs `tenant,reference,timestamp` (plus `,profile` when a proctoring profile is named).
3. Returns `{ signature, timestamp }`, which the SDK forwards unchanged.

Two ways to sign (`lib/signing.js`):

- **The create helper** (default). The server calls ProctorSafe's `POST /api/proctor/create` with the API key, and ProctorSafe signs with the key it generated for your account. Nothing to set up, but it can't sign a proctoring profile name.
- **Your own key.** `npm run keys:generate` makes an ECDSA P-256 key pair. Upload the public key under **Settings → Security → Custom Public Key** and set `PROCTORSAFE_SIGNING_KEY`. The server then signs locally, profile included.

In a real platform, `POST /api/proctor-sign` must also check that the caller is the signed-in candidate who owns the attempt.

## Full reference

- [The `sign` callback](https://www.proctorsafe.eu/docs/integration#the-sign-callback-recommended-when-your-private-key-lives-on-a-backend)
- [Using your own private key](https://www.proctorsafe.eu/docs/integration#method-1-using-your-own-private-key-recommended-for-production)
- [Signature payload structure](https://www.proctorsafe.eu/docs/integration#signature-payload-structure)
