# Restrict an online exam to desktop computers

Your ProctorSafe account has a device policy: `any_device`, `desktop_and_tablet` or `desktop_only`. ProctorSafe enforces it when the session starts, whatever the page does.

## How the starter does it

Set `PROCTORSAFE_DEVICE_POLICY` to the same value as your account. The page passes it to `Proctor.start()` as `expectedDeviceClassPolicy`, so a phone or tablet is turned away **before** onboarding instead of after the candidate has spent a few minutes on it.

When a device isn't allowed, `Proctor.start()` rejects with `code === 'DEVICE_NOT_ALLOWED'` and a message written for the candidate. The page shows that message as is. A refused start uses nothing from your account, and the same attempt starts normally on an allowed device.

Keep the value equal to your account setting. It can only refuse earlier, never admit a device your account refuses, and a stale value turns away candidates your account would allow.

## Full reference

- [When the candidate is on a device your policy does not allow](https://www.proctorsafe.eu/docs/integration#when-the-candidate-is-on-a-device-your-policy-does-not-allow)
- [Refusing the device before onboarding starts](https://www.proctorsafe.eu/docs/integration#refusing-the-device-before-onboarding-starts)
