# AGENTS.md

Guidance for coding agents working in this repository. `CLAUDE.md` is a symlink to this file.

## What this is

A reference integration of the ProctorSafe proctoring SDK: an Express server (`server.js`, `lib/`) and a static exam page (`public/`). People use it as a template for their own exam platform.

## Rules

- **Secrets stay on the server.** `PROCTORSAFE_API_KEY`, `PROCTORSAFE_SIGNING_KEY` and `PROCTORSAFE_WEBHOOK_SECRET` are read from `.env` by the server only. Never send them to the browser, never put them in `public/` or `/config.js`, never commit `.env`, and never ask the user to paste a secret into chat.
- **SDK calls are `window.Proctor` members only**: `checkRequirements`, `preload`, `start`, `mark`, `startSection`, `endSection`, `end`, `liveness`. Check option names against `types/proctor.d.ts` (fetched by `npm run types:fetch`).
- **Detection settings live on the proctoring profile in the dashboard**, not in `start()` settings. Don't add identity, gaze or audio thresholds to the page.
- **Section labels are a contract.** A Section Exemption matches the exact label passed to `startSection`.
- **Sign the exact payload.** `tenant,reference,timestamp`, plus `,profile` only when a profile is named. The create helper can't sign a profile.
- **Verify webhooks over the raw body**, and keep acknowledging before processing.

## Checks

```bash
npm run check   # downloads the live SDK types and type-checks public/*.js
npm test        # signing, webhook verification, config
```

Both must pass before committing.

## ProctorSafe tooling for agents

- Skill: <https://www.proctorsafe.eu/skills/proctorsafe.zip>. It knows the integration and points at the right guide sections.
- Onboarding MCP server: see <https://www.proctorsafe.eu/docs/coding-agent>. With an agent key that has onboarding write access, it can allow an origin, create and test a webhook endpoint, and check readiness. It can't create API keys or start sessions.
- Full reference: <https://www.proctorsafe.eu/docs/integration> (also as markdown at `/docs/integration.md`).
