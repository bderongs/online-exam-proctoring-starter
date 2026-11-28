// Reads and checks the starter's environment once, at startup.

export const DEVICE_POLICIES = ['any_device', 'desktop_and_tablet', 'desktop_only'];

/**
 * @param {NodeJS.ProcessEnv} env
 * @returns {{ ok: true, config: StarterConfig } | { ok: false, errors: string[] }}
 */
export function loadConfig(env) {
  const errors = [];
  const config = {
    baseUrl: (env.PROCTORSAFE_BASE_URL || 'https://www.proctorsafe.eu').replace(/\/+$/, ''),
    tenant: env.PROCTORSAFE_TENANT || '',
    apiKey: env.PROCTORSAFE_API_KEY || '',
    signingKey: env.PROCTORSAFE_SIGNING_KEY || '',
    webhookSecret: env.PROCTORSAFE_WEBHOOK_SECRET || '',
    profile: env.PROCTORSAFE_PROFILE || '',
    devicePolicy: env.PROCTORSAFE_DEVICE_POLICY || '',
    port: Number(env.PORT || 3000),
  };

  if (!config.tenant) errors.push('PROCTORSAFE_TENANT is empty: set it to the tenant slug shown on your dashboard.');
  if (!config.apiKey) errors.push('PROCTORSAFE_API_KEY is empty: create a Backend key under Dashboard → API Keys.');
  if (config.profile && !config.signingKey) {
    errors.push(
      'PROCTORSAFE_PROFILE is set but PROCTORSAFE_SIGNING_KEY is empty. The create helper cannot sign a ' +
        'profile name, so naming a profile needs your own key: run `npm run keys:generate`.',
    );
  }
  if (config.devicePolicy && !DEVICE_POLICIES.includes(config.devicePolicy)) {
    errors.push(`PROCTORSAFE_DEVICE_POLICY must be one of ${DEVICE_POLICIES.join(', ')}, or empty.`);
  }

  return errors.length ? { ok: false, errors } : { ok: true, config };
}

/**
 * @typedef {object} StarterConfig
 * @property {string} baseUrl
 * @property {string} tenant
 * @property {string} apiKey
 * @property {string} signingKey
 * @property {string} webhookSecret
 * @property {string} profile
 * @property {string} devicePolicy
 * @property {number} port
 */
