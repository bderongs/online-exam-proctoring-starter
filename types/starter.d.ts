import type { IProctorSDK, ProctorConfig } from './proctor';

declare global {
  /** The SDK script tag defines `Proctor` as a global (also reachable as `window.Proctor`). */
  var Proctor: IProctorSDK;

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
