# Identity verification in an online exam

During onboarding, ProctorSafe captures a reference photo of the candidate. Through the exam it keeps comparing the live camera against it, and raises a `DIFFERENT_PERSON` event if someone else appears.

## How the starter does it

Nothing in the page code: identity settings live on a **proctoring profile** in the dashboard, not in `Proctor.start()`. To use one:

1. Sign with your own key (see [signing](sign-proctoring-session-server-side.md)). The create helper can't sign a profile name.
2. Create a profile under **Settings → Proctoring Profiles** and adjust the identity check there if the defaults don't suit you.
3. Set `PROCTORSAFE_PROFILE` to the profile's name. The page passes it as `proctoringProfile`, and the server signs it.

What happens when the reference photo can't be validated before the exam (flag the session, block the start, or ignore) is an account setting under **Settings → Features**. On block, `Proctor.start()` rejects with the code `CAMERA_PREFLIGHT_REFERENCE_UNSTABLE`, and the same attempt can be retried.

## Full reference

- [Proctoring profiles](https://www.proctorsafe.eu/docs/integration#proctoring-profiles)
- [Tuning the identity check](https://www.proctorsafe.eu/docs/integration#tuning-the-identity-check)
- [Validating the reference photo before the exam](https://www.proctorsafe.eu/docs/integration#validating-the-reference-photo-before-the-exam)
