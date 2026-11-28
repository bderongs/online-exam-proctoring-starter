// @ts-check
// Polls our own server, which reads the session from ProctorSafe with the API key.

/** @param {string} id */
const el = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
const reference = new URLSearchParams(location.search).get('ref');

const ACTIONS = /** @type {Record<string, string>} */ ({
  APPROVE_AUTOMATICALLY: 'Approve automatically',
  PERFORM_SPOT_CHECK: 'Perform a spot check',
  CONDUCT_INVESTIGATION: 'Conduct an investigation',
  VOID_AUTOMATICALLY: 'Void automatically',
});

async function refresh() {
  if (!reference) {
    el('error').textContent = 'No attempt reference in the URL. Take the exam first.';
    return false;
  }
  const response = await fetch(`/api/attempts/${encodeURIComponent(reference)}/result`);
  if (!response.ok) {
    el('error').textContent = `Could not load the result (${response.status}).`;
    return true;
  }
  el('error').textContent = '';
  const result = await response.json();

  el('score').textContent = result.trustScore === null ? 'Not available yet' : String(result.trustScore);
  el('status').textContent = `Session ${result.sessionId}: ${result.status}, review ${result.reviewStatus}`;

  const ai = result.aiAnalysis;
  if (result.aiInsightsMode && result.aiInsightsMode !== 'enabled' && !ai) {
    el('ai-note').textContent = `AI Insights is ${result.aiInsightsMode} on this account.`;
  } else if (!ai || ai.status !== 'COMPLETED') {
    el('ai-note').textContent = 'The analysis runs after the session ends. This page refreshes until it arrives.';
  } else {
    el('ai-action').textContent = `Recommended action: ${ACTIONS[ai.recommendedAction] ?? ai.recommendedAction}`;
    el('ai-summary').textContent = ai.summary ?? '';
    const list = el('ai-highlights');
    list.textContent = '';
    for (const h of ai.highlights) {
      const li = document.createElement('li');
      li.textContent = `${h.timestamp} ${h.eventType} (${h.severity}): ${h.description}`;
      list.append(li);
    }
    el('ai-note').textContent =
      ai.reviewActionsSince > 0 ? 'A reviewer has changed the scoring since this analysis ran.' : '';
  }

  if (result.webhooks.length) {
    const list = el('webhooks');
    list.textContent = '';
    for (const w of result.webhooks) {
      const li = document.createElement('li');
      const extra = w.trustScore != null ? `, score ${w.trustScore}` : '';
      li.textContent = `${new Date(w.receivedAt).toLocaleTimeString()} ${w.type}${extra}${w.outcome ? `, ${w.outcome}` : ''}`;
      list.append(li);
    }
  }

  // Keep polling until the analysis has arrived.
  return !(ai && ai.status === 'COMPLETED');
}

async function loop() {
  const again = await refresh().catch(() => true);
  if (again) setTimeout(loop, 5000);
}
loop();
