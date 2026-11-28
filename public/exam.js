// @ts-check
// Online exam proctoring starter: the browser half. Only SDK calls and calls to our own server.

/** @typedef {import('../types/proctor').ProctorEvent} ProctorEvent */
/** @typedef {import('../types/proctor').ProctorConfig} ProctorConfig */
/** @typedef {import('../types/proctor').SignRequest} SignRequest */

// `Proctor` is the global the SDK script tag defines. Don't redeclare it.
const config = window.STARTER_CONFIG;

/** @param {string} id */
const el = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
/** @param {string} id @param {boolean} visible */
const show = (id, visible = true) => el(id).classList.toggle('hidden', !visible);

/** @type {string | null} */
let applicationReference = null;

// --- Event log ------------------------------------------------------------

const log = el('event-log');
let logEmpty = true;

/** Every SDK event arrives here in real time. A real platform might store or react to some. @param {ProctorEvent} event */
function onProctorEvent(event) {
  if (logEmpty) {
    log.textContent = '';
    logEmpty = false;
  }
  const item = document.createElement('li');
  item.textContent = `${new Date(event.timestamp).toLocaleTimeString()}  ${event.source}  ${event.type}`;
  log.prepend(item);
  while (log.children.length > 100) log.lastElementChild?.remove();
}

// --- 1. Check requirements ------------------------------------------------

el('check-btn').addEventListener('click', async () => {
  const button = /** @type {HTMLButtonElement} */ (el('check-btn'));
  button.disabled = true;
  const results = el('check-results');
  results.textContent = 'Checking…';

  let requirements;
  try {
    requirements = await Proctor.checkRequirements({ showLoadingProgress: true });
  } catch (error) {
    results.textContent = `The setup check failed: ${/** @type {Error} */ (error).message}`;
    button.disabled = false;
    return;
  }

  results.textContent = '';
  /** @param {string} text @param {'ok'|'warn'|'bad'} tone */
  const add = (text, tone) => {
    const li = document.createElement('li');
    li.textContent = text;
    li.className = tone;
    results.append(li);
  };
  add(requirements.browserSupported ? 'Browser supported' : 'This browser is not supported', requirements.browserSupported ? 'ok' : 'bad');
  add(`Camera: ${requirements.camera}`, requirements.camera === 'available' ? 'ok' : 'bad');
  add(`Microphone: ${requirements.microphone}`, requirements.microphone === 'available' ? 'ok' : 'bad');
  if (requirements.devicePerformance === 'degraded') {
    // Advisory only: it never makes `success` false, so the candidate can still go on.
    add('Your device may be slow to run proctoring smoothly. A newer device is recommended.', 'warn');
  }

  button.disabled = false;
  if (requirements.success) {
    show('start-hint');
    show('start-btn');
  }
});

// --- 2. Start the session -------------------------------------------------

el('start-btn').addEventListener('click', async () => {
  const button = /** @type {HTMLButtonElement} */ (el('start-btn'));
  button.disabled = true;
  el('start-error').textContent = '';

  try {
    // Your platform opens the attempt and owns its unique applicationReference.
    const attempt = await postJson('/api/attempts', {});
    applicationReference = attempt.applicationReference;

    /** @type {ProctorConfig} */
    const proctorConfig = {
      tenantName: config.tenantName,
      applicationReference: attempt.applicationReference,
      // Called just before the session opens, after onboarding, so the signature is fresh.
      sign: signOnServer,
      settings: { hudMode: 'full', showLoadingProgress: true },
    };
    // Detection settings, the identity gate and Section Exemptions come from this profile,
    // configured in the dashboard. Naming it here requires signing with your own key.
    if (config.proctoringProfile) proctorConfig.proctoringProfile = config.proctoringProfile;
    // Refuse a disallowed device before onboarding instead of after. Keep it equal to your account setting.
    if (config.devicePolicy) proctorConfig.expectedDeviceClassPolicy = config.devicePolicy;

    const sessionId = await Proctor.start(proctorConfig, onProctorEvent);
    await postJson(`/api/attempts/${attempt.applicationReference}/session`, { sessionId });

    show('step-setup', false);
    show('section-mcq');
    // The label is what a Section Exemption matches, so keep it exact.
    await Proctor.startSection('Multiple choice', { questions: 2 });
  } catch (error) {
    button.disabled = false;
    const err = /** @type {Error & { code?: string }} */ (error);
    // DEVICE_NOT_ALLOWED carries a sentence written for the candidate: show it as is.
    el('start-error').textContent =
      err.code === 'DEVICE_NOT_ALLOWED' ? err.message : `The exam could not start: ${err.message}`;
  }
});

/**
 * The SDK's `sign` callback. Our server mints the timestamp and signs it, and the SDK forwards
 * both unchanged. The private key and API key never reach this page.
 * @param {SignRequest} request
 */
async function signOnServer({ tenantName, applicationReference, proctoringProfile }) {
  return postJson('/api/proctor-sign', { tenantName, applicationReference, proctoringProfile });
}

// --- 3. Sections and marks ------------------------------------------------

for (const input of document.querySelectorAll('#section-mcq input[type="radio"]')) {
  input.addEventListener('change', (e) => {
    const radio = /** @type {HTMLInputElement} */ (e.target);
    // A point-in-time marker on the session timeline. Never put personal data in it.
    Proctor.mark('QUESTION_ANSWERED', { questionId: radio.name, choice: radio.value });
  });
}

el('next-btn').addEventListener('click', async () => {
  await Proctor.endSection();
  show('section-mcq', false);
  show('section-oral');
  await Proctor.startSection('Oral response', { expectsSpeech: true });
});

// --- 4. End the session ---------------------------------------------------

el('submit-btn').addEventListener('click', async () => {
  const button = /** @type {HTMLButtonElement} */ (el('submit-btn'));
  button.disabled = true;
  await Proctor.endSection();
  // The trust score is not returned here by default: the candidate's browser shouldn't see it.
  // Your server reads it with the API key instead (see results.html).
  await Proctor.end();
  show('section-oral', false);
  show('step-done');
  /** @type {HTMLAnchorElement} */ (el('results-link')).href = `/results.html?ref=${encodeURIComponent(applicationReference ?? '')}`;
});

// --- helpers ---------------------------------------------------------------

/** @param {string} url @param {unknown} body */
async function postJson(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.status === 204 ? null : response.json();
}
