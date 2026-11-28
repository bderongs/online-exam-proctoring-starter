// The SDK's published types import DeviceClassPolicy from an internal package that isn't
// published. This declares it so the type check works. Remove once the SDK types inline it.
declare module '@proctor/proctoring-config' {
  export type DeviceClassPolicy = 'any_device' | 'desktop_and_tablet' | 'desktop_only';
}
