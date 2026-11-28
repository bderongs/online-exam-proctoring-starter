# GDPR and online proctoring

If you run exams for candidates in the EU, you are the controller for their data and need a lawful basis and usually a DPIA before you proctor them.

## What the starter does to help

- It sends nothing personal to ProctorSafe beyond what the SDK collects for proctoring. The `applicationReference` is a random id (`starter-<uuid>`), not a name or email.
- Marks carry only a question id and choice. Don't add personal data to `Proctor.mark()` metadata.
- Secrets and results stay on your server, and the results view is meant for your reviewers, not candidates.

## Where to read more

- [GDPR-compliant proctoring with ProctorSafe](https://www.proctorsafe.eu/gdpr-compliant-proctoring?utm_source=github&utm_medium=referral&utm_campaign=starter)
- [DPIA template for online proctoring](https://www.proctorsafe.eu/articles/dpia-template-online-proctoring?utm_source=github&utm_medium=referral&utm_campaign=starter)
- [Sub-processors](https://www.proctorsafe.eu/subprocessors?utm_source=github&utm_medium=referral&utm_campaign=starter)
- [Data retention](https://www.proctorsafe.eu/docs/integration#data-retention)
