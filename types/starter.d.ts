import type { ProctorConfig } from './proctor';

declare global {
  interface Window {
    /** Non-secret settings served by the starter's server at /config.js. */
    STARTER_CONFIG: {
      tenantName: string;
      proctoringProfile: string | null;
      devicePolicy: NonNullable<ProctorConfig['expectedDeviceClassPolicy']> | null;
    };
  }
}

export {};
