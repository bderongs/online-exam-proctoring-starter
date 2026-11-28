# Online exam proctoring starter

A small, complete example of a proctored online exam built on the [ProctorSafe](https://www.proctorsafe.eu/?utm_source=github&utm_medium=referral&utm_campaign=starter) SDK. One Express server and two plain HTML pages, no build step. Use it as a template, read it as a reference, or hand it to a coding agent as a starting point.

It shows the whole round trip an exam platform needs:

| Step | Where |
|---|---|
| Check the candidate's browser, camera and microphone | `public/exam.js` (`Proctor.checkRequirements`) |
| Sign the session start on your server, with your own key or ProctorSafe's helper | `lib/signing.js`, `POST /api/proctor-sign` |
| Start the session with a proctoring profile and a device policy | `public/exam.js` (`Proctor.start`) |
| Track exam sections and answers | `Proctor.startSection`, `Proctor.endSection`, `Proctor.mark` |
| End the session | `Proctor.end` |
| Receive and verify webhooks | `lib/webhook.js`, `POST /webhooks/proctorsafe` |
| Read the trust score and AI Insights server-side | `GET /api/attempts/:ref/result` |

The API key, signing key and webhook secret stay on the server. The browser only runs the SDK.

## Run it in five minutes

You need Node 20 or later and a ProctorSafe account. A [free trial](https://www.proctorsafe.eu/docs/quickstart?utm_source=github&utm_medium=referral&utm_campaign=starter) works.

1. **Allow the origin.** In the dashboard, open **Settings → Network & Origins** and add `http://localhost:3000`.
2. **Create an API key.** Under **API Keys**, create a **Backend key**. It is shown once.
3. **Configure the starter.**

   ```bash
   cp .env.example .env
   ```

   Set `PROCTORSAFE_TENANT` to the slug on your dashboard (it looks like `trial-a1b2c3d4`) and `PROCTORSAFE_API_KEY` to the key.
4. **Start it.**

   ```bash
   npm install
   npm start
   ```

5. Open <http://localhost:3000>, check your setup, take the exam, and submit. The results page shows what your platform received: the trust score, the AI Insights recommendation once the analysis has run, and the webhooks delivered.

Each attempt uses one session from your account.

## Receive webhooks locally

ProctorSafe delivers webhooks only to a public `https` URL. To try them on your machine, expose port 3000 with a tunnel (for example `cloudflared tunnel --url http://localhost:3000` or `ngrok http 3000`). Then, under **Settings → Webhooks**:

1. Add an endpoint at `https://<your-tunnel>/webhooks/proctorsafe`.
2. Set a signing secret, and put the same value in `.env` as `PROCTORSAFE_WEBHOOK_SECRET`. The starter then rejects any request whose signature doesn't match.
3. Use **Send test**. The server logs the `webhook.ping`.

## Sign with your own key, and use a proctoring profile

By default the starter asks ProctorSafe's create helper to sign each session start with the key generated for your account. That helper can't sign a proctoring profile name. To name a profile, sign with your own key:

```bash
npm run keys:generate
```

Paste the public key under **Settings → Security → Custom Public Key**, put the private key in `.env` as `PROCTORSAFE_SIGNING_KEY`, then create a profile under **Settings → Proctoring Profiles** and set `PROCTORSAFE_PROFILE` to its name. The profile is where detection settings and the identity check are tuned. See [docs/identity-verification-online-exam.md](docs/identity-verification-online-exam.md).

## Guides

One page per feature, each pointing at the full reference:

- [Sign a proctoring session start on your server](docs/sign-proctoring-session-server-side.md)
- [Verify a proctoring webhook signature](docs/verify-proctoring-webhook-signature.md)
- [Identity verification in an online exam](docs/identity-verification-online-exam.md)
- [Restrict an online exam to desktop computers](docs/restrict-exam-to-desktop.md)
- [Allow speaking in one exam section (Section Exemptions)](docs/section-exemptions-oral-exam.md)
- [Show candidates in-exam warnings](docs/candidate-warnings-online-exam.md)
- [Read the trust score and AI Insights](docs/read-trust-score-and-ai-insights.md)
- [GDPR and online proctoring](docs/gdpr-compliant-online-proctoring.md)

## Working with a coding agent

[`AGENTS.md`](AGENTS.md) tells a coding agent such as Claude Code how this repository is laid out and what it must not do. To adapt the starter to your own exam platform, install the [ProctorSafe skill](https://www.proctorsafe.eu/docs/coding-agent?utm_source=github&utm_medium=referral&utm_campaign=starter): it can allow your origin and set up your webhook endpoint through the onboarding MCP server. You still create the API key yourself.

## Before production

This is a starting point, not a finished platform:

- Attempts live in memory. Store them, and the session id each one maps to, in your own database.
- `POST /api/proctor-sign` must check that the caller is the signed-in candidate who owns the attempt. Otherwise anyone who finds it can open sessions on your account.
- The results page is for your reviewers or admins, not candidates.
- Keep `PROCTORSAFE_DEVICE_POLICY` equal to your account's device setting.

## Licence

MIT. See [LICENSE](LICENSE).
