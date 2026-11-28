// Online exam proctoring starter: the server half.
// Everything secret (API key, signing key, webhook secret) stays here. The browser only runs the SDK.
import 'dotenv/config';
import express from 'express';
import { loadConfig } from './lib/config.js';
import { signSessionStart } from './lib/signing.js';
import { verifyWebhook } from './lib/webhook.js';
import { REFERENCE_PATTERN, createAttempt, getAttempt, recordWebhook } from './lib/attempts.js';

const loaded = loadConfig(process.env);
if (!loaded.ok) {
  console.error('The starter cannot start until .env is fixed:\n- ' + loaded.errors.join('\n- '));
  process.exit(1);
}
const config = loaded.config;
const app = express();

// Keep the raw body: the webhook signature covers the exact bytes ProctorSafe sent.
app.use(
  express.json({
    verify: (req, _res, buf) => {
      /** @type {any} */ (req).rawBody = buf.toString('utf8');
    },
  }),
);
app.use(express.static('public'));

// Non-secret settings the exam page needs. Never put a key in here.
app.get('/config.js', (_req, res) => {
  const pageConfig = {
    baseUrl: config.baseUrl,
    tenantName: config.tenant,
    proctoringProfile: config.profile || null,
    devicePolicy: config.devicePolicy || null,
  };
  res.type('application/javascript').send(`window.STARTER_CONFIG = ${JSON.stringify(pageConfig)};`);
});

// 1. Your platform opens an attempt and gives it a unique applicationReference.
app.post('/api/attempts', (_req, res) => {
  const attempt = createAttempt();
  res.status(201).json({ applicationReference: attempt.reference });
});

// 2. The SDK's `sign` callback asks for a signature just before the session opens.
// In a real platform, also check that the caller is the signed-in candidate who owns this
// attempt; otherwise anyone who finds this endpoint can open sessions on your account.
app.post('/api/proctor-sign', async (req, res) => {
  const { tenantName, applicationReference, proctoringProfile } = req.body ?? {};
  if (tenantName !== config.tenant) return res.status(400).json({ error: 'unknown tenant' });
  if (typeof applicationReference !== 'string' || !REFERENCE_PATTERN.test(applicationReference) || !getAttempt(applicationReference)) {
    return res.status(404).json({ error: 'unknown attempt' });
  }
  if ((proctoringProfile ?? '') !== config.profile) return res.status(400).json({ error: 'unexpected proctoring profile' });

  try {
    res.json(await signSessionStart(config, { applicationReference, proctoringProfile: config.profile || undefined }));
  } catch (error) {
    console.error('Signing failed:', /** @type {Error} */ (error).message);
    res.status(502).json({ error: 'could not sign the session start' });
  }
});

// 3. The page reports the session id that Proctor.start() resolved with.
app.post('/api/attempts/:reference/session', (req, res) => {
  const attempt = getAttempt(req.params.reference);
  if (!attempt) return res.status(404).json({ error: 'unknown attempt' });
  const { sessionId } = req.body ?? {};
  if (typeof sessionId !== 'string' || !sessionId) return res.status(400).json({ error: 'sessionId required' });
  attempt.sessionId = sessionId;
  res.status(204).end();
});

// 4. Results, read server-side with the API key. The trust score is not returned to the
// candidate's browser by Proctor.end() by default, so this is where your platform reads it.
app.get('/api/attempts/:reference/result', async (req, res) => {
  const attempt = getAttempt(req.params.reference);
  if (!attempt) return res.status(404).json({ error: 'unknown attempt' });
  if (!attempt.sessionId) return res.status(409).json({ error: 'no session yet' });

  const response = await fetch(`${config.baseUrl}/api/proctor/sessions/${encodeURIComponent(attempt.sessionId)}`, {
    headers: { Authorization: `Bearer ${config.apiKey}` },
  });
  if (!response.ok) return res.status(502).json({ error: `session API answered ${response.status}` });
  const session = await response.json();

  // Pass on only what the results page shows, never the raw payload.
  res.json({
    sessionId: attempt.sessionId,
    status: session.status,
    reviewStatus: session.reviewStatus,
    trustScore: session.trustScore ?? null,
    aiInsightsMode: session.aiInsightsMode ?? null,
    aiAnalysis: session.aiAnalysis
      ? {
          status: session.aiAnalysis.status,
          recommendedAction: session.aiAnalysis.recommendedAction,
          summary: session.aiAnalysis.summary,
          highlights: (session.aiAnalysis.highlights ?? []).map((/** @type {any} */ h) => ({
            timestamp: h.timestamp,
            eventType: h.eventType,
            description: h.description,
            severity: h.severity,
          })),
          reviewActionsSince: session.aiAnalysis.reviewActionsSince ?? 0,
        }
      : null,
    webhooks: attempt.webhooks,
  });
});

// 5. Webhooks: ProctorSafe tells your platform how each session went.
app.post('/webhooks/proctorsafe', (req, res) => {
  if (config.webhookSecret) {
    const ok = verifyWebhook({
      rawBody: /** @type {any} */ (req).rawBody ?? '',
      signature: req.get('x-proctor-signature'),
      timestamp: req.get('x-proctor-timestamp'),
      secret: config.webhookSecret,
    });
    if (!ok) return res.status(401).json({ error: 'bad signature' });
  } else {
    console.warn('Webhook accepted without a signature check: set PROCTORSAFE_WEBHOOK_SECRET.');
  }

  // Acknowledge first: ProctorSafe waits up to 10 seconds, then retries.
  res.status(200).json({ received: true });

  const event = req.body;
  if (!event || typeof event.id !== 'string') return;
  if (!recordWebhook(event)) return; // Repeat delivery.
  console.log(`Webhook ${event.type}${event.session ? ` for ${event.session.applicationReference}` : ''}`);
});

app.listen(config.port, () => {
  const signing = config.signingKey ? 'your own key' : 'the ProctorSafe create helper';
  console.log(`Exam starter on http://localhost:${config.port} (tenant ${config.tenant}, signing with ${signing})`);
});
